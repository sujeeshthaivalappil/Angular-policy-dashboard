# Policy Desk — Insurance Policy Dashboard

An Angular 19 + TypeScript app for managing insurance policies: spot upcoming renewals, search and sort the policy book, and add or edit policies with validated forms.

**Live demo:** https://sujeeshthaivalappil.github.io/Angular-policy-dashboard/

<img width="1913" height="1083" alt="image" src="https://github.com/user-attachments/assets/a7894b49-b9fd-40f7-a69f-c2d4b21b3b10" />
<img width="527" height="851" alt="image" src="https://github.com/user-attachments/assets/e3017393-39b2-42bb-8899-1d319f1ba57b" />



## Why I built it

I work on insurance-domain web applications, where renewals, premiums and policy data are everyday concerns. I built Policy Desk to practise modern Angular (standalone components, signals, RxJS, reactive forms, lazy loading) on a problem I know well.

## Features

- **Overview:** policies ending in the next 60 days, active premium, pending approvals, and premium by policy type
- **Policy list:** search by holder or policy number, filter by type and status, sortable columns, and pagination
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
| State and data | RxJS (`BehaviorSubject`), Angular signals, `HttpClient` |
| Forms | Reactive Forms with custom cross-field validators |
| Routing | Angular Router with lazy-loaded pages |
| Testing | Jasmine / Karma |
| Hosting | GitHub Pages |

## How it works

- `PolicyService` loads seed data from `public/data/policies.json` over `HttpClient`, then keeps all changes in memory. It acts as a mock API, so changes reset when the page is refreshed.
- The list page uses signals and `computed()` for filtering, sorting and pagination.
- Each page (overview, list, form) is lazy-loaded, so the initial bundle stays small.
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
  services/    PolicyService (HTTP load + in-memory store) and its tests
  pages/
    dashboard/     Overview page
    policy-list/   Search, filter, sort, pagination
    policy-form/   Create and edit form with validators
public/data/       policies.json seed data
```

## Testing

Unit tests cover the policy service (add, remove, renewals window) and the form validators (date order, cover versus premium).

## What I'd add next

- A real backend (Spring Boot or Node/Express) in place of the JSON file
- Login with a route guard
- CSV export and a premium chart on the overview page
- End-to-end tests
- A GitHub Actions workflow to test and deploy on every push

## Author

**Sujeesh T V** — Front-end developer (Angular, JavaScript)

- GitHub: [sujeeshthaivalappil](https://github.com/sujeeshthaivalappil)
- LinkedIn: [sujeesh-thaivalappil](https://www.linkedin.com/in/sujeesh-thaivalappil)
- Portfolio: https://sujeeshthaivalappil.github.io/portfolio/
