# Wellnest lifestyle platform

Starter code for the connected public website, customer portal, workers portal, and private CRM/administration surface. “Wellnest” is placeholder branding and can be renamed.

## Applications and hostnames

This first version is a single Next.js application with host-based routing. It keeps one shared design system while exposing distinct hostnames:

| Host | Surface | Local URL |
|---|---|---|
| Main domain | Public website | `http://localhost:3000` |
| `app.` subdomain | Customer portal | `http://app.localhost:3000` |
| `team.` subdomain | Workers portal | `http://team.localhost:3000` |
| `admin.` subdomain | Private administration and CRM | `http://admin.localhost:3000` |

In production, point the root domain and these subdomains to the same web deployment, with wildcard DNS or explicit DNS records. Configure HTTPS for every hostname.

## File structure

```text
lifestyle/
├── app/
│   ├── admin/                # CRM overview and section routes
│   ├── customer/             # Customer dashboard and section routes
│   ├── team/                 # Worker dashboard and section routes
│   ├── layout.tsx            # Shared root layout and metadata
│   ├── page.tsx              # Public marketing website
│   └── styles.css             # Shared responsive design system
├── components/
│   ├── Brand.tsx
│   └── PortalShell.tsx
├── proxy.ts                   # Host routing and prototype admin gate
├── .env.example
├── next.config.mjs
├── package.json
└── tsconfig.json
```

## Run locally

1. Install Node.js 20.9 or later.
2. Install project dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and set a unique `ADMIN_USERNAME` and `ADMIN_PASSWORD`.
4. Start the project with `npm run dev`.
5. Open the local URLs in the table above. The admin hostname prompts for the configured credentials. `localhost/admin` is also available for local administration.

## Current implementation status

The pages are a responsive front-end prototype using fictional sample records. Navigation and panels illustrate the intended customer, worker, and CRM surfaces. They are not connected to a database, real identity provider, scheduling service, payment processor, or messaging provider. Do not enter real customer or health information.

The admin host currently uses HTTP Basic authentication as a temporary development gate. Before production, replace it with an organization identity provider (OIDC/SSO), server-side role and assignment checks, session management, and audit logging. Hostname routing by itself does not secure an application. Professional records and general CRM activity must be stored and authorized separately as described in the SRS.

The project uses the current Next.js 16 Proxy convention for hostname routing. Proxy provides request routing, not full session management or authorization; production identity and role checks must run in the application and data layer.

## Next engineering steps

1. Agree on launch jurisdiction, operating model, CRM source of truth, and hosting/DNS provider.
2. Add authentication, authorization, database schema, migrations, and server-side audit events.
3. Implement enquiry intake, customer profiles, consent records, appointment management, and staff assignment.
4. Add secure professional records and consent-controlled cross-discipline referrals.
5. Connect notifications and one payment flow; then add automated acceptance checks and deployment configuration.

