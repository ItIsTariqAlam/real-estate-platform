import 'dotenv/config';

import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { Pool } from 'pg';
import { timingSafeEqual } from 'crypto';

import { syncQueue, startSyncWorker } from './ingestion/syncWorker';

const app = express();
const port = Number(process.env.PORT) || 5000;

// ==========================================
// SECURITY HEADERS
// ==========================================

app.use(helmet());

// ==========================================
// CORS CONFIGURATION
// ==========================================

const allowedOrigin =
  process.env.FRONTEND_URL || 'http://localhost:3000';

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || origin === allowedOrigin) {
      return callback(null, true);
    }

    return callback(null, false);
  },
  methods: ['GET', 'POST'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'x-admin-api-key'
  ],
}));

// ==========================================
// REQUEST BODY LIMIT
// ==========================================

app.use(express.json({ limit: '10kb' }));

// ==========================================
// RATE LIMITING
// ==========================================

const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

const strictLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

app.use('/api', publicLimiter);

// ==========================================
// DATABASE CONNECTION
// ==========================================

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on('error', (error) => {
  console.error('Unexpected database error:', error);
});

// ==========================================
// HEALTH CHECK
// ==========================================

app.get('/health', async (_req: Request, res: Response) => {
  try {
    await pool.query('SELECT 1');

    res.json({
      status: 'healthy',
      database: 'connected'
    });
  } catch (error) {
    console.error('Health check failed:', error);

    res.status(503).json({
      status: 'unhealthy',
      database: 'disconnected'
    });
  }
});

// ==========================================
// PROPERTY SEARCH
// ==========================================

app.get('/api/properties', async (req: Request, res: Response) => {
  try {
    const minPriceParam = req.query.minPrice;
    const propertyTypeParam = req.query.propertyType;

    let minPrice: number | null = null;

    if (minPriceParam !== undefined) {
      const parsed = Number(minPriceParam);

      if (
        !Number.isInteger(parsed) ||
        parsed < 0 ||
        parsed > 100000000
      ) {
        return res.status(400).json({
          error: 'Invalid minPrice parameter.'
        });
      }

      minPrice = parsed;
    }

    const allowedPropertyTypes = [
      'all',
      'single-family',
      'condo',
      'townhouse'
    ];

    let propertyType = 'all';

    if (propertyTypeParam !== undefined) {
      if (
        typeof propertyTypeParam !== 'string' ||
        !allowedPropertyTypes.includes(propertyTypeParam)
      ) {
        return res.status(400).json({
          error: 'Invalid propertyType.'
        });
      }

      propertyType = propertyTypeParam;
    }

    const result = await pool.query(
      `SELECT
        id,
        title,
        street,
        city,
        state,
        zip_code,
        price,
        bedrooms,
        bathrooms,
        square_feet,
        image_url,
        image_alt,
        property_type
      FROM properties
      WHERE ($1::integer IS NULL OR price >= $1)
        AND ($2::text = 'all' OR property_type = $2)
      ORDER BY price ASC
      LIMIT 50`,
      [minPrice, propertyType]
    );

    const properties = result.rows.map((row) => ({
      id: row.id,
      title: row.title,
      price: row.price,
      bedrooms: row.bedrooms,
      bathrooms: Number(row.bathrooms),
      squareFeet: row.square_feet,
      imageUrl: row.image_url,
      imageAlt: row.image_alt,
      propertyType: row.property_type,
      address: {
        street: row.street,
        city: row.city,
        state: row.state,
        zipCode: row.zip_code
      }
    }));

    return res.json(properties);

  } catch (error) {
    console.error('Property search failed:', error);

    return res.status(500).json({
      error: 'Unable to retrieve properties.'
    });
  }
});

// ==========================================
// SPONSORS
// ==========================================

app.get('/api/sponsors', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT
        id,
        business_name,
        headline,
        cta_text,
        target_url,
        logo_url,
        logo_alt
      FROM sponsors
      ORDER BY business_name ASC`
    );

    const sponsors = result.rows.map((row) => ({
      id: row.id,
      businessName: row.business_name,
      headline: row.headline,
      ctaText: row.cta_text,
      targetUrl: row.target_url,
      logoUrl: row.logo_url,
      logoAlt: row.logo_alt
    }));

    return res.json(sponsors);

  } catch (error) {
    console.error('Sponsor retrieval failed:', error);

    return res.status(500).json({
      error: 'Unable to retrieve sponsors.'
    });
  }
});

// ==========================================
// ADMIN API KEY AUTHENTICATION
// ==========================================

function validateAdminKey(req: Request): boolean {
  const configuredKey = process.env.ADMIN_API_KEY;
  const suppliedKey = req.header('x-admin-api-key');

  if (!configuredKey || !suppliedKey) {
    return false;
  }

  const configuredBuffer = Buffer.from(configuredKey);
  const suppliedBuffer = Buffer.from(suppliedKey);

  if (configuredBuffer.length !== suppliedBuffer.length) {
    return false;
  }

  return timingSafeEqual(configuredBuffer, suppliedBuffer);
}

// ==========================================
// ADMIN SYNCHRONIZATION ENDPOINT
// ==========================================

app.post(
  '/api/admin/trigger-sync',
  strictLimiter,
  async (req: Request, res: Response) => {

    if (!validateAdminKey(req)) {
      return res.status(401).json({
        error: 'Unauthorized.'
      });
    }

    try {
      const job = await syncQueue.add('reso-sync', {
        requestedAt: new Date().toISOString(),
      });

      return res.status(202).json({
        message: 'Synchronization job queued.',
        jobId: job.id,
        status: 'queued',
      });

    } catch (error) {
      console.error('Unable to queue synchronization job:', error);

      return res.status(503).json({
        error: 'Synchronization service is temporarily unavailable.'
      });
    }
  }
);

// ==========================================
// SERVER STARTUP
// ==========================================

const syncWorker = startSyncWorker();

app.listen(port, '0.0.0.0', () => {
  console.log(`API server listening on port ${port}`);
});

// ==========================================
// GRACEFUL SHUTDOWN
// ==========================================

async function shutdown() {
  console.log('Shutting down API server...');

  try {
    await syncWorker.close();
    await syncQueue.close();
    await pool.end();

    console.log('API shutdown completed.');
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);