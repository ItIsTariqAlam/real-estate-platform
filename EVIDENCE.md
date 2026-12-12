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


## 9. Continuous Integration

GitHub Actions was configured to automatically run frontend checks whenever changes are pushed to the main branch or a pull request targets main.

The workflow performs:
- Dependency installation using npm ci.
- Automated frontend tests using Vitest.
- Production frontend build using TypeScript and Vite.

Result:
- GitHub Actions workflow: Successful
- Workflow run: Frontend CI #1
- Branch: main

## 10. Summary

The project successfully implements its core functionality, automated testing, accessibility checks, production compilation, Lighthouse auditing, and GitHub Actions continuous integration.
## 11. Go-To-Market Chaos Drill Evidence

### Database Disconnection and Recovery

Test procedure: PostgreSQL was temporarily stopped using Docker Compose. The API health endpoint was queried during the outage. PostgreSQL was then restarted.

Observed results:
- PostgreSQL container stopped successfully.
- API health endpoint returned HTTP 503 during the database outage.
- PostgreSQL restarted successfully and returned to healthy status.
- API health endpoint subsequently returned HTTP 200 with status healthy and database connected.

Result: PASS — the API detected the database outage and recovered after PostgreSQL restarted.

### Broken Property Image Fallback

A Playwright test was added to simulate a missing property image by changing its image URL to a nonexistent resource. The test verifies that the application replaces the failed image with its SVG fallback.

Result: PASS — confirmed by the Playwright test run.

### Accessibility and Keyboard Navigation

Automated accessibility verification uses Playwright and axe-core with WCAG 2.1 Level A and AA rules. A separate keyboard navigation test verifies the expected tab order for interactive elements.

Results:
- WCAG 2.1 A/AA automated accessibility scan: PASS.
- Keyboard navigation test: PASS.
- Manual screen-reader verification: PENDING.

Note: Automated accessibility scans and keyboard tests do not replace testing with an actual screen reader. Record manual screen-reader results after completing that verification.

## 12. Go-To-Market CI Pipeline

The GitHub Actions quality gate runs automated checks for the application. The production Docker environment and Playwright accessibility tests are used for validation. The latest confirmed accessibility fixes resolved the previously identified color-contrast and favorite-button accessible-name issues.

## 13. Production Docker Smoke Test

- PostgreSQL container health: PASS
- Redis container health: PASS
- API health endpoint: PASS (healthy; database connected)
- Frontend HTTP response: PASS (200 OK)
- API container non-root identity: PASS (node)
- BullMQ worker startup: PASS
- External RESO synchronization: NOT VERIFIED (request failed after retries)


## 14. Database Backup and Restore Validation
- Production database backup creation: PASS
- Backup file encoding and integrity: PASS
- Backup size: 3,779 bytes
- Restore into separate temporary PostgreSQL database: PASS
- Restored properties table: 3 records
- Restored sponsors table: 1 record
- Restored table verification: PASS
- Temporary database and restore files cleanup: PASS
- Production database modified during validation: NO

## 15. Screen Reader Verification
- Windows Narrator manual test: PASS
- Sponsor link announcement: PASS
- Filter control announcements: PASS
- Favorite button accessible names and pressed states: PASS
- Keyboard navigation with Narrator: PASS

## 16. Staging Deployment Status
- Local Docker production stack: VERIFIED
- API health and database connectivity: PASS
- Frontend HTTP response: PASS (200 OK)
- PostgreSQL and Redis container health: PASS
- Public cloud staging URL: NOT DEPLOYED (no paid hosting provisioned)
- Cloud deployment and recovery instructions: DOCUMENTED in RUNBOOK.md
