
import { useEffect, useState } from "react";

interface Property {
  id: string;
  title: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  squareFeet: number;
  imageUrl: string;
  imageAlt: string;
  propertyType: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
}

interface Sponsor {
  id: string;
  businessName: string;
  headline: string;
  ctaText: string;
  targetUrl: string;
  logoUrl: string;
  logoAlt: string;
}

// Shared styling
const styles = `
  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    font-family: Arial, Helvetica, sans-serif;
    background: #f5f6f8;
    color: #202936;
  }

  button, input, select {
    font: inherit;
  }

  .navbar {
    background: #172b4d;
    color: white;
    padding: 20px 7%;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .logo {
    font-size: 24px;
    font-weight: bold;
  }

  .nav-label {
    font-size: 14px;
    color: #dce5f2;
  }

  .hero {
    background: linear-gradient(120deg, #172b4d, #315b85);
    color: white;
    padding: 75px 7%;
    text-align: center;
  }

  .hero h1 {
    font-size: clamp(30px, 5vw, 48px);
    margin: 0 0 15px;
  }

  .hero p {
    font-size: 17px;
    color: #e0e8f2;
    margin: 0;
  }

  .container {
    max-width: 1250px;
    margin: auto;
    padding: 45px 25px;
  }

  .section-heading {
    margin-bottom: 25px;
  }

  .section-heading h2 {
    font-size: 30px;
    margin: 0 0 8px;
  }

  .section-heading p {
    color: #5b6678;
    margin: 0;
  }

  .filters {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    background: white;
    padding: 20px;
    border-radius: 10px;
    margin-bottom: 30px;
    box-shadow: 0 3px 12px rgba(0,0,0,0.05);
  }

  .filter-field {
    display: flex;
    flex-direction: column;
    gap: 7px;
    flex: 1;
    min-width: 200px;
  }

  .filter-field label {
    font-weight: bold;
    font-size: 14px;
  }

  .filter-field input,
  .filter-field select {
    padding: 12px;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    font-size: 15px;
    background: white;
  }

  .filter-field input:focus,
  .filter-field select:focus {
    outline: 3px solid #bfdbfe;
    border-color: #315b85;
  }

  .sponsor {
    display: flex;
    align-items: center;
    gap: 18px;
    background: #e8eff8;
    border: 1px solid #cbd9eb;
    border-radius: 10px;
    padding: 18px;
    margin-bottom: 30px;
  }

  .sponsor img {
    width: 65px;
    height: 65px;
    object-fit: contain;
    border-radius: 6px;
  }

  .sponsor-info {
    flex: 1;
  }

  .sponsor-info h3 {
    margin: 0 0 7px;
    color: #172b4d;
  }

  .sponsor-info p {
    margin: 0;
    color: #475569;
    line-height: 1.5;
  }

  .sponsor a,
  .eligibility-button {
    display: inline-block;
    background: #172b4d;
    color: white;
    text-decoration: none;
    padding: 12px 18px;
    border-radius: 6px;
    font-weight: bold;
    border: none;
    cursor: pointer;
  }

  .sponsor a:hover,
  .eligibility-button:hover {
    background: #315b85;
  }

  .property-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 28px;
  }

  .property-card {
    background: white;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 4px 18px rgba(0,0,0,0.07);
    transition: transform 0.2s, box-shadow 0.2s;
  }

  .property-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 25px rgba(0,0,0,0.12);
  }

  .property-image {
    width: 100%;
    aspect-ratio: 16 / 9;
    height: auto;
    object-fit: cover;
    display: block;
    background: #e2e8f0;
  }

  .property-content {
    padding: 22px;
  }

  .favorite-button {
    display: block;
    margin-bottom: 14px;
    padding: 8px 14px;
    border: 1px solid #315b85;
    border-radius: 6px;
    background: white;
    color: #315b85;
    font-weight: 600;
    cursor: pointer;
  }

  .favorite-button[aria-pressed="true"] {
    background: #315b85;
    color: white;
  }

  .favorite-button:hover {
    background: #e8eff8;
    color: #172b4d;
  }

  .favorite-button[aria-pressed="true"]:hover {
    background: #172b4d;
    color: white;
  }

  .favorite-button:focus-visible,
  .eligibility-button:focus-visible,
  .sponsor a:focus-visible {
    outline: 3px solid #f0b429;
    outline-offset: 3px;
  }

  .property-type {
    display: inline-block;
    background: #e8eff8;
    color: #315b85;
    padding: 6px 10px;
    border-radius: 5px;
    font-size: 12px;
    text-transform: capitalize;
    font-weight: bold;
    margin-bottom: 12px;
  }

  .property-content h3 {
    font-size: 20px;
    margin: 0 0 10px;
  }

  .address {
    color: #64748b;
    font-size: 14px;
    line-height: 1.5;
    min-height: 42px;
  }

  .price {
    font-size: 25px;
    font-weight: bold;
    color: #172b4d;
    margin: 20px 0;
  }

  .details {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    border-top: 1px solid #e5e7eb;
    padding-top: 17px;
    font-size: 13px;
    color: #475569;
  }

  .message {
    text-align: center;
    padding: 45px 20px;
    color: #64748b;
  }

  .error {
    color: #b91c1c;
  }

  .footer {
    background: #172b4d;
    color: #dce5f2;
    text-align: center;
    padding: 25px;
    font-size: 14px;
  }

  .eligibility-header {
    background: #172b4d;
    color: white;
    padding: 22px 7%;
    font-size: 24px;
    font-weight: bold;
  }

  .eligibility-container {
    max-width: 650px;
    margin: 55px auto;
    padding: 35px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  }

  .eligibility-container h1 {
    color: #172b4d;
    margin-top: 0;
  }

  .eligibility-container p {
    color: #64748b;
    line-height: 1.6;
  }

  .eligibility-field {
    margin: 20px 0;
  }

  .eligibility-field label {
    display: block;
    font-weight: bold;
    margin-bottom: 8px;
  }

  .eligibility-field input {
    width: 100%;
    padding: 13px;
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    font-size: 16px;
  }

  .eligibility-button {
    width: 100%;
    padding: 14px;
    font-size: 16px;
  }

  .demo-notice {
    background: #e8eff8;
    padding: 14px;
    border-radius: 6px;
    margin-top: 22px;
    font-size: 13px;
    line-height: 1.5;
  }

  .back-link {
    display: inline-block;
    margin-top: 22px;
    color: #315b85;
    text-decoration: none;
    font-weight: bold;
  }

  @media (max-width: 600px) {
    .navbar {
      padding: 18px 20px;
    }

    .hero {
      padding: 55px 20px;
    }

    .container {
      padding: 35px 18px;
    }

    .details {
      flex-wrap: wrap;
    }

    .sponsor {
      flex-wrap: wrap;
    }

    .eligibility-container {
      margin: 25px 15px;
      padding: 25px;
    }
  }
`;

// Property image with automatic fallback
function PropertyImage({ property }: { property: Property }) {
  const [imgSrc, setImgSrc] = useState(property.imageUrl);

  const fallbackImage =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'%3E%3Crect fill='%23e2e8f0' width='800' height='450'/%3E%3Ctext fill='%23475569' font-family='sans-serif' font-size='24' x='50%25' y='50%25' text-anchor='middle' dominant-baseline='middle'%3EProperty Photo Unavailable%3C/text%3E%3C/svg%3E";

  return (
    <img
      className="property-image"
      src={imgSrc}
      alt={property.imageAlt}
      loading="lazy"
      onError={() => {
        if (imgSrc !== fallbackImage) {
          setImgSrc(fallbackImage);
        }
      }}
    />
  );
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
}

// Mortgage eligibility demonstration page
function EligibilityPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <>
      <style>{styles}</style>

      <header className="eligibility-header">
        Pacific Coast Mortgage
      </header>

      <main className="eligibility-container">
        <h1>Mortgage Eligibility Check</h1>

        <p>
          Interested in purchasing a home? Complete this demonstration
          form to explore the information typically requested during
          a mortgage application.
        </p>

        {submitted ? (
          <div role="status" className="message">
            <h2>Demo Application Submitted!</h2>
            <p>
              Thank you for trying our demonstration. In a real
              application, a mortgage specialist would review your
              information.
            </p>
            <button
              type="button"
              className="eligibility-button"
              onClick={() => setSubmitted(false)}
            >
              Submit Another Demo
            </button>
          </div>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setSubmitted(true);
            }}
          >
            <div className="eligibility-field">
              <label htmlFor="applicantName">Full Name</label>
              <input
                id="applicantName"
                type="text"
                placeholder="Enter your name"
                autoComplete="name"
                required
              />
            </div>

            <div className="eligibility-field">
              <label htmlFor="applicantEmail">Email Address</label>
              <input
                id="applicantEmail"
                type="email"
                placeholder="Enter your email"
                autoComplete="email"
                required
              />
            </div>

            <div className="eligibility-field">
              <label htmlFor="homePrice">Estimated Home Price ($)</label>
              <input
                id="homePrice"
                type="number"
                min="1"
                placeholder="Example: 500000"
                required
              />
            </div>

            <div className="eligibility-field">
              <label htmlFor="downPayment">
                Estimated Down Payment ($)
              </label>
              <input
                id="downPayment"
                type="number"
                min="0"
                placeholder="Example: 50000"
                required
              />
            </div>

            <button className="eligibility-button" type="submit">
              Submit Demo Application
            </button>
          </form>
        )}

        <div className="demo-notice">
          <strong>Demo Notice:</strong> This is a demonstration form.
          Information is not transmitted to a server or stored. This is
          not an actual mortgage application or eligibility decision.
        </div>

        <a className="back-link" href="/">
          &larr; Back to Property Listings
        </a>
      </main>
    </>
  );
}

// Read saved favorites safely from localStorage
function getSavedFavorites(): string[] {
  try {
    const saved = JSON.parse(
      localStorage.getItem("favoriteProperties") || "[]"
    );

    if (
      Array.isArray(saved) &&
      saved.every((item) => typeof item === "string")
    ) {
      return saved;
    }

    return [];
  } catch {
    return [];
  }
}

// Main property listings page
function PropertyListings() {
  const initialParams = new URLSearchParams(window.location.search);

  const initialPropertyType =
    initialParams.get("propertyType") || "all";

  const validPropertyTypes = [
    "all",
    "single-family",
    "condo",
    "townhouse",
  ];

  const [properties, setProperties] = useState<Property[]>([]);
  const [sponsor, setSponsor] = useState<Sponsor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Initialize filters from the URL
  const [minPrice, setMinPrice] = useState(
    initialParams.get("minPrice") || ""
  );

  const [propertyType, setPropertyType] = useState(
    validPropertyTypes.includes(initialPropertyType)
      ? initialPropertyType
      : "all"
  );

  // Debounced minimum price
  const [debouncedMinPrice, setDebouncedMinPrice] = useState(
    initialParams.get("minPrice") || ""
  );

  // Favorites are stored in the browser
  const [favorites, setFavorites] = useState<string[]>(
    getSavedFavorites
  );

  // Debounce minimum price input
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedMinPrice(minPrice);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [minPrice]);

  // Synchronize filters with the browser URL
  useEffect(() => {
    const params = new URLSearchParams();

    if (minPrice !== "") {
      params.set("minPrice", minPrice);
    }

    if (propertyType !== "all") {
      params.set("propertyType", propertyType);
    }

    const query = params.toString();

    window.history.replaceState(
      {},
      "",
      query ? `/?${query}` : "/"
    );
  }, [minPrice, propertyType]);

  // Fetch properties using the debounced filters
  useEffect(() => {
    const params = new URLSearchParams();

    if (debouncedMinPrice !== "") {
      params.set("minPrice", debouncedMinPrice);
    }

    if (propertyType !== "all") {
      params.set("propertyType", propertyType);
    }

    const controller = new AbortController();

    setLoading(true);
    setError("");

    fetch(
      `http://localhost:5000/api/properties?${params.toString()}`,
      { signal: controller.signal }
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load properties.");
        }

        return response.json();
      })
      .then((data: Property[]) => {
        setProperties(data);
        setLoading(false);
      })
      .catch((err: Error) => {
        if (err.name !== "AbortError") {
          setError(
            "We couldn't load the property listings. Please try again."
          );
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [debouncedMinPrice, propertyType, retryCount]);

  // Fetch sponsor information
  useEffect(() => {
    const controller = new AbortController();

    fetch("http://localhost:5000/api/sponsors", {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load sponsor.");
        }

        return response.json();
      })
      .then((data: Sponsor[]) => {
        setSponsor(data[0] || null);
      })
      .catch((err: Error) => {
        if (err.name !== "AbortError") {
          setSponsor(null);
        }
      });

    return () => controller.abort();
  }, []);

  // Save favorites whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(
        "favoriteProperties",
        JSON.stringify(favorites)
      );
    } catch {
      // The app remains usable if browser storage is unavailable.
    }
  }, [favorites]);

  // Add or remove a property from favorites
  function toggleFavorite(id: string) {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((favoriteId) => favoriteId !== id)
        : [...current, id]
    );
  }

  return (
    <>
      <style>{styles}</style>

      <header className="navbar">
        <div className="logo">RealEstate</div>
        <div className="nav-label">Find Your Next Home</div>
      </header>

      <section className="hero">
        <h1>Find a Place to Call Home</h1>
        <p>
          Explore quality properties and discover your next home.
        </p>
      </section>

      <main className="container">
        <div className="section-heading">
          <h2>Featured Properties</h2>
          <p>Explore our available property listings.</p>
        </div>

        {sponsor && (
          <aside className="sponsor" aria-label="Sponsored business">
            <img src={sponsor.logoUrl} alt={sponsor.logoAlt} />

            <div className="sponsor-info">
              <h3>{sponsor.businessName}</h3>
              <p>{sponsor.headline}</p>
            </div>

            <a href={sponsor.targetUrl}>
              {sponsor.ctaText}
            </a>
          </aside>
        )}

        <section
          className="filters"
          aria-label="Property search filters"
        >
          <div className="filter-field">
            <label htmlFor="minPrice">Minimum Price ($)</label>
            <input
              id="minPrice"
              type="number"
              min="0"
              max="100000000"
              placeholder="Enter minimum price"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
            />
          </div>

          <div className="filter-field">
            <label htmlFor="propertyType">Property Type</label>
            <select
              id="propertyType"
              value={propertyType}
              onChange={(event) =>
                setPropertyType(event.target.value)
              }
            >
              <option value="all">All Properties</option>
              <option value="single-family">Single Family</option>
              <option value="condo">Condo</option>
              <option value="townhouse">Townhouse</option>
            </select>
          </div>
        </section>

        {loading && (
          <div className="message" role="status">
            <h3>Loading properties...</h3>
            <p>Please wait while we retrieve our listings.</p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            aria-live="assertive"
            className="message error"
          >
            <h3>Service Temporarily Unavailable</h3>

            <p>{error}</p>

            <button
              type="button"
              onClick={() =>
                setRetryCount((count) => count + 1)
              }
              className="eligibility-button"
            >
              Retry Connection
            </button>
          </div>
        )}

        {!loading && !error && properties.length === 0 && (
          <div className="message">
            <h3>No properties found</h3>
            <p>Try changing your search filters.</p>
          </div>
        )}

        {!loading && !error && properties.length > 0 && (
          <>
            <p aria-live="polite">
              Showing {properties.length} propert
              {properties.length === 1 ? "y" : "ies"}.
            </p>

            <div className="property-grid">
              {properties.map((property) => {
                const isFavorite = favorites.includes(property.id);

                return (
                  <article
                    className="property-card"
                    key={property.id}
                  >
                    <PropertyImage property={property} />

                    <div className="property-content">
                      <button
                        type="button"
                        className="favorite-button"
                        onClick={() =>
                          toggleFavorite(property.id)
                        }
                        aria-pressed={isFavorite}
                        aria-label={isFavorite ? `Saved. Remove ${property.title} from favorites` : `Save ${property.title} to favorites`}
                      >
                        {isFavorite ? "Saved" : "Save"}
                      </button>

                      <span className="property-type">
                        {property.propertyType.replace("-", " ")}
                      </span>

                      <h3>{property.title}</h3>

                      <p className="address">
                        {property.address.street}
                        <br />
                        {property.address.city},{" "}
                        {property.address.state}{" "}
                        {property.address.zipCode}
                      </p>

                      <div className="price">
                        {formatPrice(property.price)}
                      </div>

                      <div className="details">
                        <span>{property.bedrooms} Beds</span>
                        <span>{property.bathrooms} Baths</span>
                        <span>
                          {property.squareFeet.toLocaleString()} Sq Ft
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </main>

      <footer className="footer">
        &copy; 2026 RealEstate Platform. All rights reserved.
      </footer>
    </>
  );
}

// Choose which page to display
function App() {
  if (window.location.pathname === "/eligibility") {
    return <EligibilityPage />;
  }

  return <PropertyListings />;
}

export default App;





