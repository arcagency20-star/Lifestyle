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

## Website assistant and footer setup

The public site includes a privacy choice panel and a wellbeing assistant endpoint that calls Ollama from the server. Install the selected model with `ollama pull qwen3:8b`, then set `OLLAMA_BASE_URL` to the Ollama service base URL and `OLLAMA_MODEL=qwen3:8b`. Keep the Ollama service private and do not expose this URL as a `NEXT_PUBLIC_` variable. On Render, `localhost` refers to the Render instance; Ollama must run at a network address the web service can reach. Without `OLLAMA_BASE_URL`, the production endpoint returns a friendly unavailable response. The service URL must include the scheme and host only, for example `https://your-private-ollama-host` (do not append `/api/chat`).

For Render account creation, configure `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET` (a random secret with at least 32 characters), and `DATABASE_URL` as private environment variables. Enable Managed Auth on the same Neon branch and allow the production app origin in Neon Auth trusted domains. Apply `db/migrations/001_lifestyle.sql` and then `db/migrations/002_mpesa_memberships.sql` to that branch. The app cannot create customer profiles or memberships until the database URL and migrations are available. Missing auth settings now return a clear 503 response instead of an unhandled server error.

Set `NEXT_PUBLIC_INSTAGRAM_URL`, `NEXT_PUBLIC_TIKTOK_URL`, and `NEXT_PUBLIC_WHATSAPP_URL` to the real organization profiles or contact link. Set `NEXT_PUBLIC_CONTACT_EMAIL` to the published contact address. Social icons are visible but inactive until their destinations are configured. The cookie panel saves necessary, analytics, and marketing preferences in the visitor's browser; optional trackers are not currently loaded.

## Membership pricing and M-Pesa sandbox

The public membership cards and signup use one shared tier list: Free Trial (KSh 0), Plus (KSh 299/month), and Ultra (KSh 600/month). Paid checkout sends a server-side M-Pesa Express STK Push using the fixed price in that list; the browser cannot choose the amount. M-Pesa credentials must be configured as private server environment variables (`MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, and `MPESA_PASSKEY`). The sandbox shortcode defaults to `174379`; set a long random `MPESA_CALLBACK_TOKEN` and a public HTTPS `MPESA_CALLBACK_URL` ending in `/api/payments/mpesa/callback`.

Before testing checkout, apply `db/migrations/002_mpesa_memberships.sql` to the Neon database after `001_lifestyle.sql`, then set the M-Pesa variables in the web service’s private environment. Sandbox callbacks activate a pending paid plan only when its checkout reference, amount, and phone match the recorded attempt. Paid plans are monthly but must be renewed manually; automatic recurring charges and the Free Trial duration are not configured.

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

