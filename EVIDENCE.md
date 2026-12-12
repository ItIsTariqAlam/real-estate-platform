# Real Estate Platform — Project Evidence

## 1. Project Overview

This project is a real estate listing platform developed as part of the Technical Implementation assignment.

The application includes property listings, search filters, sponsor integration, a mortgage eligibility demonstration page, and client-side favorites.

## 2. Implemented Features

- Property listings retrieved through the backend API.
- PostgreSQL database integration.
- Property search and filtering.
- Minimum price filtering with debouncing.
- URL query parameter synchronization.
- Property favorites saved using localStorage.
- Loading, error, and empty states.
- Accessible form labels and interactive controls.
- ARIA attributes and live result announcements.
- Responsive frontend layout.
- Sponsor banner and mortgage eligibility demonstration page.
- Docker-based application environment.

## 3. Automated Testing

Testing framework: Vitest

Testing libraries:
- React Testing Library
- Jest DOM
- jest-axe
- axe-core

Test results:

- Test files passed: 1
- Tests passed: 8
- Tests failed: 0

The automated tests cover:
- Property listing display.
- Adding and removing favorites.
- URL synchronization for property type.
- Error handling.
- URL synchronization for minimum price.
- Restoring saved favorites.
- Empty listing state.
- Automated accessibility checks.

## 4. Accessibility Testing

An automated accessibility test was implemented using axe-core through jest-axe.

Result:
- No automatically detectable accessibility violations in the tested application view.

## 5. Lighthouse Audit

Audit date: December 11, 2026

Audited URL: http://localhost

Browser: Opera GX (Chromium-based)

Results:

| Category | Score |
|---|---:|
| Performance | 93 |
| Accessibility | 95 |
| Best Practices | 96 |
| SEO | 83 |

Average score: 91.75

Lighthouse generated an HTML report containing the audit results and recommendations.

## 6. Production Build

The frontend production build completed successfully.

Command:

`npm run build`

Results:
- TypeScript compilation successful.
- Vite production build successful.
- Optimized production assets generated in the dist directory.

## 7. Deployment Environment

The application uses Docker Compose for its production environment.

Services include:
- Frontend client.
- Backend API.
- PostgreSQL database.
- Redis.

## 8. Known Limitations

- The mortgage eligibility page is a demonstration and does not process real mortgage applications.
- The administrative synchronization endpoint is not fully implemented.
- Lighthouse SEO recommendations may require further improvements.

## 9. Summary

The project successfully implements its core real estate platform functionality, automated frontend testing, accessibility checks, production compilation, and Lighthouse auditing.

Further work includes continuous integration configuration and final production deployment verification.