# Policy Desk — Insurance Policy Dashboard

An Angular 19 + TypeScript app for managing insurance policies: spot renewals, search and sort the policy book, and add or edit policies with validated forms.

**Live demo:** _add your GitHub Pages / Netlify link here_

## Features
- **Overview** with policies ending in the next 60 days, active premium, and premium by type
- **Policy list** with search, type/status filters, sortable columns and pagination
- **Create / edit** policies with reactive forms and cross-field validation (end date after start date, cover ≥ premium)
- Lazy-loaded routes, standalone components, signals and RxJS
- Seed data served over `HttpClient`; changes are kept in memory (mock API)
- Unit tests for the service and form validators

## Tech
Angular 19 · TypeScript (strict) · RxJS · Reactive Forms · Angular Router · Jasmine/Karma

## Run locally
```bash
npm install
ng serve        # http://localhost:4200
ng test         # unit tests
ng build        # production build in dist/
```

## Deploy to GitHub Pages
```bash
ng build --base-href /policy-dashboard/
npx angular-cli-ghpages --dir=dist/policy-dashboard/browser
```

## Structure
```
src/app/
  models/      Policy types
  services/    PolicyService (HTTP load + in-memory store)
  pages/       dashboard, policy-list, policy-form (lazy-loaded)
public/data/   policies.json seed data
```

## What I'd add next
Real backend (Node/Express or Spring Boot), authentication, e2e tests, and CSV export.
