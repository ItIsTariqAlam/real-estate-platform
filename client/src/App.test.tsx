import { axe } from 'jest-axe';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  waitFor,
  fireEvent,
  cleanup,
} from '@testing-library/react';
import App from './App';

const mockProperties = [
  {
    id: 'property-1',
    title: 'Modern Family Home',
    price: 500000,
    bedrooms: 3,
    bathrooms: 2,
    squareFeet: 1800,
    imageUrl: '/home1.jpg',
    imageAlt: 'Modern family home',
    propertyType: 'single-family',
    address: {
      street: '123 Main Street',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90001',
    },
  },
  {
    id: 'property-2',
    title: 'Downtown Condo',
    price: 350000,
    bedrooms: 2,
    bathrooms: 1,
    squareFeet: 1000,
    imageUrl: '/home2.jpg',
    imageAlt: 'Downtown condo',
    propertyType: 'condo',
    address: {
      street: '456 Market Street',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90002',
    },
  },
];

function mockFetch() {
  return vi.fn((input: RequestInfo | URL) => {
    const url = String(input);

    if (url.includes('/api/sponsors')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      } as Response);
    }

    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(mockProperties),
    } as Response);
  });
}

describe('RealEstate application', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState({}, '', '/');
    vi.stubGlobal('fetch', mockFetch());
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('displays property listings after loading', async () => {
    render(<App />);

    expect(
      await screen.findByRole('heading', {
        name: 'Modern Family Home',
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: 'Downtown Condo',
      })
    ).toBeInTheDocument();

    expect(screen.getByText('$500,000')).toBeInTheDocument();
    expect(screen.getByText('$350,000')).toBeInTheDocument();
  });

  it('allows users to save and remove favorite properties', async () => {
    render(<App />);

    const favoriteButton = await screen.findByRole('button', {
      name: 'Add Modern Family Home to favorites',
    });

    fireEvent.click(favoriteButton);

    await waitFor(() => {
      expect(
        screen.getByRole('button', {
          name: 'Remove Modern Family Home from favorites',
        })
      ).toHaveAttribute('aria-pressed', 'true');
    });

    expect(
      JSON.parse(localStorage.getItem('favoriteProperties') || '[]')
    ).toContain('property-1');

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Remove Modern Family Home from favorites',
      })
    );

    await waitFor(() => {
      expect(
        JSON.parse(localStorage.getItem('favoriteProperties') || '[]')
      ).not.toContain('property-1');
    });
  });

  it('updates the URL when the property type changes', async () => {
    render(<App />);

    await screen.findByRole('heading', {
      name: 'Modern Family Home',
    });

    fireEvent.change(screen.getByLabelText('Property Type'), {
      target: { value: 'condo' },
    });

    await waitFor(() => {
      expect(window.location.search).toContain('propertyType=condo');
    });
  });

  it('displays an error message when property loading fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);

        if (url.includes('/api/sponsors')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve([]),
          } as Response);
        }

        return Promise.resolve({
          ok: false,
          json: () => Promise.resolve({}),
        } as Response);
      })
    );

    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "We couldn't load the property listings. Please try again."
    );
  });

  it('updates the URL when the minimum price changes', async () => {
    render(<App />);

    await screen.findByRole('heading', {
      name: 'Modern Family Home',
    });

    fireEvent.change(screen.getByLabelText('Minimum Price ($)'), {
      target: { value: '400000' },
    });

    await waitFor(() => {
      expect(window.location.search).toContain('minPrice=400000');
    });
  });

  it('restores saved favorites when the application loads', async () => {
    localStorage.setItem(
      'favoriteProperties',
      JSON.stringify(['property-1'])
    );

    render(<App />);

    const savedButton = await screen.findByRole('button', {
      name: 'Remove Modern Family Home from favorites',
    });

    expect(savedButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('displays an empty state when no properties are returned', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);

        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(
            url.includes('/api/sponsors') ? [] : []
          ),
        } as Response);
      })
    );

    render(<App />);

    expect(
      await screen.findByRole('heading', {
        name: 'No properties found',
      })
    ).toBeInTheDocument();
  });

  it('has no automatically detectable accessibility violations', async () => {
    const { container } = render(<App />);

    await screen.findByRole('heading', {
      name: 'Modern Family Home',
    });

    const results = await axe(container);

    expect(results.violations).toEqual([]);
  });
});