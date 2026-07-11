# Buyer–Listing Auto-Match Engine

## Project Overview

A real estate agency tool that automatically matches new property listings against active buyer profiles the moment a listing is saved. Eliminates the manual "check the spreadsheet" step that causes agents to miss commissions.

**Target users:** Small real estate agencies (1–5 agents) tracking 15–30 active buyers at any time.

---

## Repository Structure

```
/
├── backend/     Spring Boot Java application (REST API + matching engine)
└── frontend/    React SPA (Vite + TypeScript)
```

---

## Backend

**Language / Runtime:** Java 21
**Framework:** Spring Boot 4.1.0
**Build tool:** Gradle (Kotlin DSL) — `build.gradle.kts`
**Base package:** `application.backend`

### Running the backend
```bash
cd backend
./gradlew bootRun                          # uses application-dev.properties by default
./gradlew bootRun --args='--spring.profiles.active=prod'
```

### Building the backend
```bash
cd backend
./gradlew build
```

### Current dependencies (build.gradle.kts)
- `spring-boot-starter-data-jpa` — JPA / Hibernate ORM
- `spring-boot-starter-web` — REST controllers
- `spring-boot-starter-validation` — Bean Validation (`@NotBlank`, `@NotNull`, etc.)
- `spring-boot-starter-security` — Spring Security (OAuth2 resource server mode)
- `spring-boot-starter-oauth2-resource-server` — JWT validation via Supabase JWKS
- `org.postgresql:postgresql` — JDBC driver
- `org.projectlombok:lombok` — `@Data`, `@Builder`, etc.
- `org.mapstruct:mapstruct:1.6.3` — compile-time entity↔DTO mappers
- `com.resend:resend-java:3.1.0` — transactional email

> **No Flyway.** Schema is managed by `spring.jpa.hibernate.ddl-auto=update` in dev and `validate` in prod (schema managed manually or via Supabase migrations in prod).
> **No custom JWT library.** Spring Security's OAuth2 resource server decodes and validates Supabase-issued JWTs natively.

### Backend package structure
```
application.backend/
├── client/        SupabaseAdminClient (service-role HTTP calls to Supabase Admin API)
├── config/        SecurityConfig (OAuth2 resource server, CORS), WebConfig
├── entity/        JPA entities + enums
├── exception/     GlobalExceptionHandler, ApiException
├── repository/    Spring Data JPA repositories
└── buyer/         BuyerController, BuyerService, dto/
```

> **No `auth/` package.** Supabase handles registration, login, and token issuance entirely. The backend only validates the tokens Supabase issues.
> **No `security/` package** with custom JWT filters. Spring Security does JWT validation declaratively.

### Spring profiles
| Profile | Active when | Purpose |
|---------|-------------|---------|
| `dev` (default) | local development | Hardcoded local Supabase URLs in `application-dev.properties` |
| `prod` | Railway deployment | All values from env vars in `application-prod.properties` |

`application.properties` holds only shared, non-secret defaults (app name, JPA dialect, etc.).

---

## Database

**Dev:** Local Supabase instance — started with `supabase start`. Provides a local PostgreSQL DB and local Auth server. **No Docker PostgreSQL needed separately.**

**Prod:** Supabase hosted PostgreSQL (replaces Railway PostgreSQL).

### Local Supabase quick-start
```bash
# First time setup (installs Supabase CLI tooling)
supabase init        # in repo root — creates supabase/ config dir

# Start local stack (PostgreSQL + Auth + Studio)
supabase start

# Outputs local credentials — copy these into application-dev.properties / .env.local:
#   DB URL:              postgresql://postgres:postgres@127.0.0.1:54322/postgres
#   API URL:             http://127.0.0.1:54321
#   anon key:            eyJ...
#   service_role key:    eyJ...
#   JWKS URI:            http://127.0.0.1:54321/auth/v1/.well-known/jwks.json
```

### Schema management
- `spring.jpa.hibernate.ddl-auto=update` in **dev** — Hibernate creates/updates tables from entities automatically.
- `spring.jpa.hibernate.ddl-auto=validate` in **prod** — schema must match entities; managed via Supabase migrations.

### Multi-tenancy
Every domain table carries `agency_id` (FK → `agencies.id`). All service-layer queries are scoped to the authenticated user's agency, resolved by looking up `users.external_uid = jwt.getSubject()`.

---

## Security — Supabase Auth

> This is the canonical auth approach for this project. Read this section before implementing any auth-related feature.

### Architecture overview

```
┌─────────────┐   login/signup    ┌──────────────────┐
│   Frontend  │ ──────────────── ▶│  Supabase Auth   │
│  (React)    │ ◀──────────────── │  (JWT issuer)    │
└─────────────┘   Supabase JWT    └──────────────────┘
       │                                   │
       │ Bearer <jwt>                      │ JWKS endpoint
       ▼                                   ▼
┌─────────────┐   validates JWT   ┌──────────────────┐
│   Backend   │ ──────────────── ▶│  NimbusJwtDecoder│
│(Spring Boot)│                   │  (ES256 / JWKS)  │
└─────────────┘                   └──────────────────┘
```

- **Supabase is the sole identity provider.** It issues JWTs (ES256), manages passwords, and handles email confirmation.
- **Spring is a pure OAuth2 Resource Server.** It never issues tokens — it only validates Supabase-issued JWTs using the Supabase JWKS endpoint.
- **No local password hashing** in Spring. `BCryptPasswordEncoder` and `UserDetailsService` are not used.

### JWT structure (Supabase-issued)
| Claim | Content |
|-------|---------|
| `sub` | Supabase auth user UUID — used to look up `users.external_uid` in our DB |
| `app_role` | Custom claim set via Supabase `app_metadata` — value is `ADMIN` or `AGENT` |
| `email` | User's email |
| `aud` | `authenticated` |

`app_role` is in `app_metadata` (not `user_metadata`) because users cannot modify `app_metadata` themselves — only the service role key can set it.

### Role model
| Role | Description |
|------|-------------|
| `ADMIN` | Agency admin — full access, can manage agents and agency settings |
| `AGENT` | Regular agent — scoped to their agency's data |

Spring Security sees these as `ROLE_ADMIN` / `ROLE_AGENT` (the `ROLE_` prefix is added by `JwtAuthenticationConverter`).

### Spring Security config pattern
```java
// SecurityConfig.java
@Bean
public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    http
        .cors(cors -> cors.configurationSource(corsConfigurationSource()))
        .csrf(csrf -> csrf.disable())
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
        .oauth2ResourceServer(oauth2 -> oauth2
            .jwt(jwt -> jwt
                .decoder(jwtDecoder())                         // NimbusJwtDecoder → Supabase JWKS
                .jwtAuthenticationConverter(jwtAuthenticationConverter()) // extracts app_role
            )
        );
    return http.build();
}

@Bean
public JwtDecoder jwtDecoder() {
    return NimbusJwtDecoder.withJwkSetUri(jwkSetUri)
        .jwsAlgorithm(SignatureAlgorithm.ES256)
        .build();
}

@Bean
public JwtAuthenticationConverter jwtAuthenticationConverter() {
    JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
    converter.setJwtGrantedAuthoritiesConverter(jwt -> {
        String role = jwt.getClaimAsString("app_role");
        if (role == null || role.isBlank()) return List.of();
        return List.of(new SimpleGrantedAuthority("ROLE_" + role));
    });
    return converter;
}
```

### Accessing the current user in controllers/services
```java
// In a controller — get the raw JWT
@GetMapping("/me")
public ResponseEntity<?> me(@AuthenticationPrincipal Jwt jwt) {
    String externalUid = jwt.getSubject();   // Supabase user UUID
    String role = jwt.getClaimAsString("app_role");
    // look up your users table by externalUid to get agency_id, etc.
}
```

Do NOT inject `CurrentAgency` via Spring Security `SecurityContextHolder` manually — use `@AuthenticationPrincipal Jwt jwt` in the controller and pass identity down to the service layer explicitly.

### SupabaseAdminClient
Used for **server-side user provisioning** (creating a Supabase auth user when an admin invites an agent). Located in `application.backend.client`.

```java
// Requires supabase.service-role-key (NEVER expose this in the frontend)
supabaseAdminClient.createAuthUser(email, tempPassword);  // returns Supabase user UUID
```

Only call `SupabaseAdminClient` from admin-protected service methods.

### Application profiles — what goes where

**`application.properties`** (shared, non-secret, committed):
```properties
spring.application.name=backend
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.open-in-view=false
app.resend.from-email=noreply@propmatach.com
server.port=8080
```

**`application-dev.properties`** (committed — local Supabase values are not secrets):
```properties
# Local Supabase DB (from `supabase start`)
spring.datasource.url=jdbc:postgresql://127.0.0.1:54322/postgres
spring.datasource.username=postgres
spring.datasource.password=postgres
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

# Local Supabase Auth JWKS
spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://127.0.0.1:54321/auth/v1/.well-known/jwks.json

# Local Supabase Admin API
supabase.url=http://127.0.0.1:54321
supabase.service-role-key=<local service_role key from `supabase start`>

cors.allowed-origins=http://localhost:5173
app.resend.api-key=re_placeholder
```

**`application-prod.properties`** (committed — values come from Railway env vars at runtime):
```properties
spring.datasource.url=${DATABASE_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=false

spring.security.oauth2.resourceserver.jwt.jwk-set-uri=${SUPABASE_JWKS_URI}

supabase.url=${SUPABASE_URL}
supabase.service-role-key=${SUPABASE_SERVICE_ROLE_KEY}

cors.allowed-origins=${CORS_ALLOWED_ORIGINS}
app.resend.api-key=${RESEND_API_KEY}
```

---

## Frontend

**Framework:** React 18 + TypeScript 5
**Build tool:** Vite 8 (with `@tailwindcss/vite` plugin)
**Styling:** Tailwind CSS v4 (CSS-based config in `src/index.css`) + shadcn/ui components
**State:** TanStack Query v5 (server state), React Router v6 (routing)
**Auth:** `@supabase/supabase-js` — handles login, session, token refresh
**HTTP:** Axios — reads `session.access_token` from `AuthContext` and sends as `Authorization: Bearer`
**Charts:** Recharts (dashboard metrics)

### Running the frontend
```bash
cd frontend
npm run dev
```

### Environment variables (`.env.local` — never committed)
```
VITE_API_URL=http://localhost:8080
VITE_SUPABASE_URL=http://127.0.0.1:54321          # local Supabase API URL
VITE_SUPABASE_ANON_KEY=<anon key from supabase start>
```

### Path alias
`@/` maps to `src/` — configured in both `vite.config.ts` and `tsconfig.app.json`.

### Adding shadcn components
```bash
cd frontend
npx shadcn@latest add <component-name>
```
If the CLI fails (known Tailwind v4 detection bug), copy components manually from ui.shadcn.com.

### Frontend directory structure

> **Pattern**: domain-driven layers (services → hooks → pages). All new features must follow this structure.

```
src/
├── api/
│   └── client.ts          Axios instance — attaches Supabase access_token from AuthContext
├── components/
│   ├── AppLayout.tsx      Sidebar layout (Dashboard / Buyers / Listings nav)
│   ├── ProtectedRoute.tsx Checks auth + role; redirects to /login if not authorised
│   ├── buyers/            Buyer-specific reusable components
│   └── ui/                shadcn/ui components
├── context/
│   └── AuthContext.tsx    Supabase session state; useAuth() → { session, user, loading, signOut }
├── hooks/                 TanStack Query wrappers — ONE FILE PER DOMAIN ENTITY
│   └── useBuyer.ts        useCreateBuyer, useBuyers, useBuyer, useUpdateBuyerStatus
├── lib/
│   ├── supabaseClient.ts  createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
│   └── utils.ts           cn() helper (clsx + tailwind-merge)
├── model/                 TypeScript types per domain (re-exports from types/)
│   └── buyer.ts
├── pages/
│   ├── LoginPage.tsx      Supabase email/password sign-in form
│   ├── DashboardPage.tsx
│   ├── BuyersPage.tsx
│   └── AddBuyerPage.tsx   React Hook Form + useCreateBuyer hook
├── services/              ALL axios calls live here, organised by domain
│   └── dataService.ts     buyerService — list / getById / create / updateStatus
└── types/
    └── buyer.ts           Raw buyer type definitions
```

### Auth flow (frontend)
1. `supabaseClient.ts` creates the Supabase JS client with `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`.
2. `AuthContext` calls `supabase.auth.getSession()` on mount and subscribes to `onAuthStateChange`.
3. On `SIGNED_IN`, `AuthContext` fetches `/api/auth/me` from the Spring backend (with the Supabase JWT) to get the app user profile (agency, role, name).
4. `src/api/client.ts` reads `session.access_token` from `AuthContext` and attaches it as `Authorization: Bearer` to every Axios request.
5. `ProtectedRoute` reads `user` + `loading` from `AuthContext`; redirects to `/login` if unauthenticated, shows a 403 page if the role is insufficient.

### Frontend coding conventions

| Concern | Rule |
|---------|------|
| **Forms** | Always use **React Hook Form** (`useForm`, `register`, `Controller`) — never `useState` for form field state |
| **Server state** | Always use **TanStack Query** (`useQuery`, `useMutation`) via a hook in `src/hooks/` |
| **API calls** | All axios calls go in `src/services/dataService.ts` — hooks call the service, pages call the hook |
| **Types** | Define in `src/types/`, re-export from `src/model/` — all new code imports from `@/model/` |
| **Components** | Domain-specific components go in `src/components/<domain>/` (e.g. `buyers/LocationTagInput.tsx`) |
| **Custom inputs** | Use `Controller` from React Hook Form to integrate non-native inputs (tag inputs, pill selectors) |
| **Auth token** | Never store the token manually. Read `session.access_token` from `AuthContext`; Supabase handles refresh. |

---

## Infrastructure

| Service  | Hosts | Cost |
|----------|-------|------|
| Supabase | PostgreSQL DB + Auth (local dev & prod) | Free tier / Pro $25/mo |
| Railway  | Spring Boot JAR | Free hobby tier / ~$5/mo |
| Vercel   | React SPA (Vite build) | Free tier |
| GitHub   | Monorepo | Free |
| Resend   | Transactional email | 3,000 emails/month free |

---

## Domain Model (abbreviated)

| Table | Purpose |
|-------|---------|
| `agencies` | Multi-tenant root |
| `users` | Agents/admins within an agency — `external_uid` links to Supabase auth user |
| `buyers` | Buyer profiles with matching criteria |
| `buyer_locations` | Normalized preferred locations (one buyer → many rows) |
| `listings` | Properties the agency is selling |
| `buyer_listing_matches` | Persisted match results with score + `matched_criteria` JSONB |
| `notification_log` | Audit log of every email sent |

### `users` table — key columns
| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | Internal app ID |
| `external_uid` | UUID UNIQUE | Supabase auth user UUID (`jwt.getSubject()`) |
| `agency_id` | UUID FK | Links to `agencies` |
| `role` | ENUM | `ADMIN` or `AGENT` — mirrors `app_role` in JWT |
| `full_name` | VARCHAR | Display name |
| `email` | VARCHAR | Denormalised from Supabase for display |

---

## Feature Build Status

| # | Area | Features | Status |
|---|------|----------|--------|
| 1 | **Auth & Infrastructure** | Supabase auth, Spring OAuth2 resource server, login page, ProtectedRoute | 🔲 Backlog |
| 2 | **Buyer Management** | US-004–010 — Buyer CRUD backend + frontend, buyer list, buyer detail | 🔲 In Progress |
| 3 | **Listing Management** | US-011–015 — Listing CRUD backend + frontend | 🔲 Backlog |
| 4 | **Matching Engine** | US-016–019 — ListingCreatedEvent, MatchingService, match action PATCH | 🔲 Backlog |
| 5 | **Notifications** | US-021–022 — Resend email dispatch, match email template | 🔲 Backlog |
| 6 | **Dashboard** | US-024–026 — Metrics endpoint, dashboard page, cold buyers list | 🔲 Backlog |
| 7 | **Nice-to-have** | US-020, US-023, US-027 — Retroactive match, cold buyer digest, admin stats | 🔲 Backlog |

> Feature planning tracked in `build-3-user-stories-and-features.xlsx` at repo root.

---

## Notes

- Spring Boot **4.1.0** (spec said 3.3 — actual project uses 4.1.0).
- Backend uses **Gradle** Kotlin DSL, not Maven.
- Tailwind CSS v4 — no `tailwind.config.js`. All theme tokens in `src/index.css` under `@layer base`.
- `noUnusedLocals` and `noUnusedParameters` are ON in `tsconfig.app.json` — prefix unused vars with `_`.
- Supabase JWT algorithm is **ES256** (asymmetric). `NimbusJwtDecoder` must be configured with `.jwsAlgorithm(SignatureAlgorithm.ES256)`.
- `app_role` must be set in **`app_metadata`** (not `user_metadata`) so users cannot tamper with it. Set via `SupabaseAdminClient` or the Supabase dashboard.
