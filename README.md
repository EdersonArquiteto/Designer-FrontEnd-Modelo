# DS Enterprise — Designer Front-End Model

A production-oriented **Angular** application template focused on **authentication**, **role-based access**, and **reusable UI**. It is structured for scalability: clear separation between core infrastructure, feature modules, and shared building blocks.

---

## Overview

This project delivers a modern SPA with **server-side rendering (SSR)** for better first paint and SEO-friendly hosting patterns, while keeping a familiar developer experience (CLI, strict TypeScript, lazy-loaded routes).

**Highlights**

- **Standalone components** end-to-end (no NgModules in app code).
- **Lazy-loaded routes** for auth and feature areas to reduce initial bundle size.
- **Centralized HTTP** with interceptors for API base URL, bearer tokens, and error handling.
- **Client state** with **NgRx Signals** (`@ngrx/signals`) for authentication and user listing flows.
- **Angular Material** for accessible, consistent UI primitives.
- **Environment-based configuration** for API URLs, branding assets, and company metadata.

---

## Tech Stack

| Area | Technology |
|------|------------|
| Framework | [Angular](https://angular.dev/) 20.x |
| Language | TypeScript 5.9 (strict mode) |
| UI | Angular Material 20, Angular CDK |
| HTTP | `@angular/common/http` with functional interceptors |
| State | `@ngrx/signals` (signal stores) |
| Styling | SCSS, global theming in `src/styles.scss` |
| SSR | `@angular/ssr` + Express (`src/server.ts`) |
| Runtime (SSR) | Node.js + Express 5 |

---

## Project Structure

```
src/app/
├── core/           # Cross-cutting: auth, guards, interceptors, shell layout, stores, models
├── features/       # Domain features: auth, dashboard, users (lazy-loaded)
└── shared/         # Reusable UI and form primitives
```

- **`core`**: services (`AuthService`, UI helpers), `authGuard`, HTTP interceptors, `Shell` layout, `AuthStore`, and domain models.
- **`features`**: route-level components and page logic (login, password recovery, first access, dashboard, user management).
- **`shared`**: design-system style components consumed by multiple features.

Static assets (logos, illustrations) live under `public/` and are referenced from environment configuration.

---

## Features

- **Authentication**: login; password recovery flow with multi-step UI; first access / activation with numeric code inputs.
- **Protected shell**: main layout with navigation; routes guarded by `authGuard` (redirect to login with `returnUrl`).
- **Authorization**: role metadata on routes and structural directive `*hasRole` for template-level checks.
- **User management**: list with pagination-oriented store, filters, and forms (admin-oriented route).
- **Dashboard**: lightweight placeholder area for authenticated users.
- **Theming**: light/dark toggle in shell (UI preferences persisted where applicable).

---

## Component Reuse & Design System

The **`shared`** layer is the primary reuse surface. Components are **standalone** and intended to compose feature screens without duplicating markup or behavior.

| Component | Role |
|-----------|------|
| **Button, Card, Avatar** | Layout and actions |
| **Input, Textarea, Select, Checkbox, Radio, Datepicker** | Form controls built on a shared **`ControlValueAccessor` base** (`shared/base/base-value-accessor.ts`) for consistent value propagation with reactive forms |
| **Data table** | Tabular presentation with configurable columns |
| **Accordion, Confirm dialog** | Disclosure and modal confirmation patterns |

**How reuse is enforced**

- **Single abstraction for form controls**: custom inputs extend the same base class so features only wire validators and labels, not low-level DOM sync.
- **Consistent API**: components expose inputs/outputs in a predictable way and are imported where needed (tree-shakable standalone imports).
- **Feature isolation**: screens in `features/*` compose `shared` components; cross-cutting concerns stay in `core`.

---

## Getting Started

### Prerequisites

- **Node.js** (LTS recommended)
- **npm** (bundled with Node)

### Install

```bash
npm install
```

### Development server

```bash
npm start
```

Then open `http://localhost:4200/`. The app uses the development environment (`environment.development.ts`) when served with the default dev configuration.

### Production build

```bash
npm run build
```

Output is written to `dist/ds-enterprise/`.

### Run SSR server (after build)

```bash
npm run serve:ssr:ds-enterprise
```

### Unit tests

```bash
npm test
```

---

## Configuration

API and branding endpoints are defined in:

- `src/environments/environment.ts` — production defaults
- `src/environments/environment.development.ts` — local development overrides

Adjust `apiUrl`, `authApiUrl`, and `assets` paths to match your backend and CDN.

---

## Scripts (from `package.json`)

| Script | Description |
|--------|-------------|
| `npm start` | `ng serve` — dev server |
| `npm run build` | Production build |
| `npm run watch` | Build with watch + development config |
| `npm test` | Karma + Jasmine unit tests |
| `npm run serve:ssr:ds-enterprise` | Serve SSR bundle from `dist` |

---

## Repository

This template is published as **[Designer-FrontEnd-Modelo](https://github.com/EdersonArquiteto/Designer-FrontEnd-Modelo)** on GitHub.

---

## License

This project is **private** (`"private": true` in `package.json`). Use and distribution are subject to your organization’s policies.
