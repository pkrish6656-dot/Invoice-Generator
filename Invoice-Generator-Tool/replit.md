# Invoicely - Invoice Management Application

## Overview

Invoicely is a full-stack invoicing application that lets users create professional invoices, manage clients, track payments, and view revenue dashboards. The app is branded as "Invoicely" and provides a clean, professional UI for small business invoicing workflows. Key features include:

- **Dashboard** with revenue charts and stats cards
- **Client management** (CRUD operations)
- **Invoice creation and editing** with line items
- **Invoice viewing and printing** (CSS @media print)
- **Business settings** (company info, currency, logo, tax ID)

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side router)
- **State Management**: TanStack React Query for server state, React Hook Form for form state
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming, custom color palette (deep navy, crisp white, slate gray)
- **Charts**: Recharts for dashboard revenue visualization
- **Date Handling**: date-fns
- **Build Tool**: Vite with React plugin
- **Path Aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

The frontend lives in `client/` with the entry point at `client/src/main.tsx`. Pages are in `client/src/pages/`, custom hooks in `client/src/hooks/`, and reusable components in `client/src/components/`.

### Backend Architecture
- **Framework**: Express.js on Node.js with TypeScript
- **Runtime**: tsx for development, esbuild for production builds
- **API Pattern**: RESTful JSON API under `/api/*` prefix
- **Route Definitions**: Shared route contracts in `shared/routes.ts` with Zod schemas for input validation and response types
- **Authentication**: Replit Auth integration exists in `server/replit_integrations/auth/` but is currently bypassed with a mock user middleware (`MOCK_USER_ID = "static-user-id"`) — all API routes use this static user
- **Session Storage**: connect-pg-simple for PostgreSQL-backed sessions

The server entry point is `server/index.ts`. Routes are registered in `server/routes.ts`. The development server uses Vite middleware (configured in `server/vite.ts`) while production serves static files from `dist/public` (configured in `server/static.ts`).

### Data Storage
- **Database**: PostgreSQL via `DATABASE_URL` environment variable
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` (main tables) and `shared/models/auth.ts` (auth tables)
- **Migrations**: Drizzle Kit with `drizzle-kit push` command (schema push approach, not migration files)
- **Schema Design**:
  - `users` — User accounts (required for Replit Auth)
  - `sessions` — Session storage (required for Replit Auth)
  - `settings` — Per-user business settings (business name, address, logo, tax ID, currency)
  - `clients` — Per-user client records (name, email, address)
  - `invoices` — Per-user invoices (client reference, invoice number, dates, status: draft/sent/paid/void)
  - `invoice_items` — Line items on invoices (description, quantity, price), cascade delete with parent invoice
- **Validation**: Zod schemas generated from Drizzle tables via `drizzle-zod`, with custom composite schemas for invoice creation/updates with items

### Shared Layer
The `shared/` directory contains code used by both frontend and backend:
- `shared/schema.ts` — Drizzle table definitions, Zod validation schemas, and TypeScript types
- `shared/routes.ts` — API route contracts (paths, methods, input/output schemas) used by both server routing and client data fetching hooks
- `shared/models/auth.ts` — Auth-related table definitions (users, sessions)

### Build System
- **Development**: `tsx server/index.ts` with Vite dev server middleware for HMR
- **Production Build**: Custom build script (`script/build.ts`) that runs Vite build for client and esbuild for server, outputting to `dist/`
- **Server Bundle**: esbuild bundles server code with selective dependency externalization for faster cold starts

### Key Design Decisions
1. **Shared route contracts**: API paths, methods, and Zod schemas are defined once in `shared/routes.ts` and consumed by both server handlers and client hooks — keeps frontend/backend in sync
2. **Mock auth for development**: Authentication is stubbed out with a static user ID, making it easy to develop without Replit Auth. The full Replit Auth integration code exists and can be re-enabled
3. **Per-user data isolation**: All storage queries filter by `userId` to ensure users only see their own data
4. **Component library**: Full shadcn/ui component set is installed and configured, providing a comprehensive design system

## External Dependencies

### Database
- **PostgreSQL** — Required. Must be provisioned and `DATABASE_URL` environment variable set. Used for all data storage including sessions.

### Authentication
- **Replit Auth (OpenID Connect)** — Infrastructure exists in `server/replit_integrations/auth/` but currently bypassed with mock user. Requires `ISSUER_URL`, `REPL_ID`, and `SESSION_SECRET` environment variables when enabled.

### Key NPM Packages
- `drizzle-orm` + `drizzle-kit` — Database ORM and schema management
- `express` + `express-session` — HTTP server and session handling
- `connect-pg-simple` — PostgreSQL session store
- `zod` + `drizzle-zod` — Schema validation
- `@tanstack/react-query` — Server state management
- `react-hook-form` + `@hookform/resolvers` — Form handling
- `recharts` — Dashboard charts
- `date-fns` — Date formatting
- `wouter` — Client-side routing
- `shadcn/ui` ecosystem (Radix UI primitives, class-variance-authority, tailwind-merge, clsx)

### Environment Variables
- `DATABASE_URL` — PostgreSQL connection string (required)
- `SESSION_SECRET` — Session encryption key (required when auth is enabled)
- `REPL_ID` — Replit environment identifier (set automatically in Replit)
- `ISSUER_URL` — OIDC issuer URL (defaults to Replit's OIDC endpoint)