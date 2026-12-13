# Policy Desk — Insurance Policy Dashboard

An Angular 19 + TypeScript app for managing insurance policies: track renewal status, visualize premiums and renewals, search and sort the policy book, and add or edit policies with validated forms.

**Live demo:** https://sujeeshthaivalappil.github.io/Angular-policy-dashboard/

<img width="1913" height="1083" alt="image" src="https://github.com/user-attachments/assets/a7894b49-b9fd-40f7-a69f-c2d4b21b3b10" />
<img width="527" height="851" alt="image" src="https://github.com/user-attachments/assets/e3017393-39b2-42bb-8899-1d319f1ba57b" />



## Why I built it

I work on insurance-domain web applications, where renewals, premiums and policy data are everyday concerns. I built Policy Desk to practise modern Angular (standalone components, signals, RxJS, reactive forms, lazy loading) on a problem I know well.

## Features

- **Overview:** policies ending in the next 60 days, active premium, renewal bucket summaries, and premium by policy type
- **Charts:** premium by policy type and renewal counts for the next six months, with live updates and accessible summaries
- **Renewal workflow:** automatic Active / Due / Lapsed status, 30/60/90-day renewal buckets, query-param status filtering, and an in-page Mark as renewed confirmation
- **Policy list:** search by holder or policy number, filter by type and status, sortable columns, pagination, and renewal countdowns
- **Create / edit policy:** reactive forms with validation, including policy number format, end date after start date, and sum insured at least the premium
- **Delete policy** with a confirmation prompt
- **Responsive layout** that works on desktop and mobile
- **Accessible basics:** keyboard focus styles, labelled form fields, and sortable table headers with `aria-sort`

![Policy list](docs/policies.png)

## Tech stack

| Area | Used |
| --- | --- |
| Framework | Angular 19 (standalone components, new control flow) |
| Language | TypeScript (strict mode) |
| State and data | Angular Signals (`PolicyStore`), RxJS for HTTP loading, `HttpClient` |
| Charts | ng2-charts and Chart.js |
| Forms | Reactive Forms with custom cross-field validators |
| Routing | Angular Router with lazy-loaded pages |
| Testing | Jasmine / Karma |
| Hosting | GitHub Pages |

## How it works

- `PolicyService` loads seed data from `public/data/policies.json` over `HttpClient`; the root-provided `PolicyStore` owns the policy list and filter/sort/page signals.
- `PolicyStore` derives filtered, sorted and paged policies, premium summaries, renewal buckets and chart data with computed signals. Components read these signals directly, so edits and renewals update the dashboard immediately.
- Renewal status is recalculated from each policy's renewal date when data is loaded or changed; Renewed is retained as a manually selected workflow status.
- Each page (overview, list, form) is lazy-loaded, so the initial bundle stays small.
- Chart.js registration is scoped to the lazy dashboard route, keeping chart code out of the initial bundle.
- The edit page reads the `:id` route parameter through router input binding.

## Run locally

Requires Node.js 20 or newer.

```bash
git clone https://github.com/sujeeshthaivalappil/Angular-policy-dashboard.git
cd Angular-policy-dashboard
npm install
npx ng serve
```

Open http://localhost:4200.

Other commands:

```bash
npx ng test     # run unit tests
npx ng build    # production build in dist/
```

## Deploy to GitHub Pages

```bash
npx ng build --base-href /Angular-policy-dashboard/
npx angular-cli-ghpages --dir=dist/policy-dashboard/browser
```

## Project structure

```
src/app/
  models/      Policy types and constants
  services/    PolicyService (seed loader), PolicyStore (signals + derived state) and tests
  pages/
    dashboard/     Overview page
    policy-list/   Search, filter, sort, pagination
    policy-form/   Create and edit form with validators
public/data/       policies.json seed data
```

## Testing

Unit tests cover PolicyStore calculations and CRUD, chart data mapping, renewal status boundaries, and form validators (date order, cover versus premium, and future renewal dates).

## What I'd add next

- A real backend (Spring Boot or Node/Express) in place of the JSON file
- Login with a route guard
- CSV export
- End-to-end tests
- A GitHub Actions workflow to test and deploy on every push

## Author

**Sujeesh T V** — Front-end developer (Angular, JavaScript)

- GitHub: [sujeeshthaivalappil](https://github.com/sujeeshthaivalappil)
- LinkedIn: [sujeesh-thaivalappil](https://www.linkedin.com/in/sujeesh-thaivalappil)
- Portfolio: https://sujeeshthaivalappil.github.io/portfolio/
