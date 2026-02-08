# RadioDesignz - Backend Setup Guide

> **Stack:** NestJS 11 + Prisma 6 + PostgreSQL 15 (Google Cloud SQL)
> **Location:** `client_app/backend/`

---

## Table of Contents

1. [Project Structure](#project-structure)
2. [Dependencies](#dependencies)
3. [Environment Variables](#environment-variables)
4. [Phase 1: Backend Code (Completed)](#phase-1-backend-code-completed)
5. [Phase 2: GCP Connection Setup](#phase-2-gcp-connection-setup)
6. [Phase 3: Database Migration](#phase-3-database-migration)
7. [Phase 4: Running the Backend](#phase-4-running-the-backend)
8. [API Endpoints Reference](#api-endpoints-reference)
9. [Database Schema](#database-schema)
10. [Security Details](#security-details)
11. [Troubleshooting](#troubleshooting)

---

## Project Structure

```
client_app/backend/
├── prisma/
│   └── schema.prisma              # Database schema (User + RefreshToken)
├── src/
│   ├── main.ts                    # App bootstrap (CORS, validation, port)
│   ├── app.module.ts              # Root module
│   ├── prisma/
│   │   ├── prisma.module.ts       # Global database module
│   │   └── prisma.service.ts      # PrismaClient lifecycle
│   ├── auth/
│   │   ├── auth.module.ts         # Auth module (JWT, Passport)
│   │   ├── auth.controller.ts     # Auth endpoints
│   │   ├── auth.service.ts        # Auth business logic
│   │   ├── dto/
│   │   │   ├── signup.dto.ts      # Sign-up validation
│   │   │   ├── signin.dto.ts      # Sign-in validation
│   │   │   └── refresh-token.dto.ts
│   │   ├── guards/
│   │   │   └── jwt-auth.guard.ts  # Route protection
│   │   └── strategies/
│   │       └── jwt.strategy.ts    # Passport JWT extraction
│   └── user/
│       ├── user.module.ts         # User module
│       └── user.service.ts        # User CRUD operations
├── .env                           # Local environment (DO NOT COMMIT)
├── .env.example                   # Environment template
├── .gitignore
├── nest-cli.json
├── package.json
├── tsconfig.json
└── tsconfig.build.json
```

---

## Dependencies

### Runtime Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@nestjs/core` | ^11.0.0 | NestJS core framework |
| `@nestjs/common` | ^11.0.0 | Common utilities and decorators |
| `@nestjs/platform-express` | ^11.0.0 | Express HTTP adapter |
| `@nestjs/config` | ^4.0.0 | Environment variable management |
| `@nestjs/jwt` | ^11.0.0 | JWT token generation/verification |
| `@nestjs/passport` | ^11.0.0 | Authentication middleware |
| `@prisma/client` | ^6.0.0 | Database ORM client |
| `passport` | ^0.7.0 | Authentication framework |
| `passport-jwt` | ^4.0.1 | JWT authentication strategy |
| `bcrypt` | ^5.1.1 | Password hashing (cost factor 12) |
| `class-validator` | ^0.14.1 | DTO validation decorators |
| `class-transformer` | ^0.5.1 | DTO transformation |
| `uuid` | ^11.0.0 | UUID generation for refresh tokens |
| `reflect-metadata` | ^0.2.2 | Decorator metadata |
| `rxjs` | ^7.8.1 | Reactive extensions |

### Dev Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `@nestjs/cli` | ^11.0.0 | NestJS CLI (build, generate) |
| `@nestjs/schematics` | ^11.0.0 | Code generation schematics |
| `prisma` | ^6.0.0 | Prisma CLI (migrate, generate) |
| `typescript` | ^5.7.0 | TypeScript compiler |
| `@types/bcrypt` | ^5.0.2 | Bcrypt type definitions |
| `@types/express` | ^5.0.0 | Express type definitions |
| `@types/passport-jwt` | ^4.0.1 | Passport JWT types |
| `@types/node` | ^22.0.0 | Node.js type definitions |
| `@types/uuid` | latest | UUID type definitions |

---

## Environment Variables

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://prince:PASS@localhost:5433/test_radiosdesignz?schema=public` |
| `JWT_ACCESS_SECRET` | Secret for signing access tokens | Generate with: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens | Generate a different secret with the same command |
| `JWT_ACCESS_EXPIRATION` | Access token lifespan | `15m` |
| `JWT_REFRESH_EXPIRATION` | Refresh token lifespan | `7d` |
| `PORT` | Backend server port | `4000` |
| `NODE_ENV` | Environment | `development` / `production` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:3000` |
| `GCP_PROJECT_ID` | GCP project ID | `radiodesignz` |
| `GCP_CLOUD_SQL_INSTANCE` | Cloud SQL instance connection | `radiodesignz:us-east4:radiodesignz` |

---

## Phase 1: Backend Code (Completed)

The following has been built and compiles successfully:

- **NestJS project** scaffolded with TypeScript
- **Prisma schema** with `User` and `RefreshToken` models
- **Auth module** with complete sign-up/sign-in flow
- **JWT authentication** with access + refresh token rotation
- **Password validation** (10+ chars, uppercase, lowercase, number, special char)
- **Bcrypt hashing** with cost factor 12
- **Validation pipes** for all request DTOs
- **CORS** configured for frontend origin

To verify the build:

```bash
cd client_app/backend
npx nest build
```

---

## Phase 2: GCP Connection Setup (Completed)

### Authentication: Application Default Credentials (ADC) — Keyless

The project uses **ADC** instead of service account keys (key creation is disabled by org policy). This is Google's recommended approach.

**Service accounts created (keys NOT required):**
- `radiodesignz-api-backend` — Cloud SQL Client, Secret Manager Accessor
- `radiodesignz-file-service` — Storage Object Admin, Cloud SQL Client
- `radiodesignz-messaging` — Pub/Sub Publisher/Subscriber, Cloud SQL Client
- `radiodesignz-cloud-run` — Cloud Run Invoker, Cloud SQL Client

### Local Development Setup

**Step 1: Authenticate with ADC**
```powershell
gcloud auth login admin@radiodesingz.com
gcloud config set account admin@radiodesingz.com
gcloud config set project radiodesignz
gcloud auth application-default login
gcloud auth application-default set-quota-project radiodesignz
```

> **IMPORTANT:** Ensure no `GOOGLE_APPLICATION_CREDENTIALS` env var is set. Clear it with:
> `[System.Environment]::SetEnvironmentVariable("GOOGLE_APPLICATION_CREDENTIALS", $null, "User")`

**Step 2: Install and start Cloud SQL Proxy**
```powershell
# Download (one-time)
Invoke-WebRequest -Uri "https://storage.googleapis.com/cloud-sql-connectors/cloud-sql-proxy/v2.14.3/cloud-sql-proxy.x64.exe" -OutFile "cloud-sql-proxy.exe"

# Start on port 5433 (5432 is used by local PostgreSQL)
.\cloud-sql-proxy.exe radiodesignz:us-east4:radiodesignz --port 5433
```

The proxy listens on `localhost:5433` and forwards to Cloud SQL via ADC.

**Step 3: Update .env**

The `.env` uses URL-encoded password for special characters:
```env
DATABASE_URL="postgresql://prince:URL_ENCODED_PASSWORD@localhost:5433/test_radiosdesignz?schema=public"
GCP_PROJECT_ID="radiodesignz"
GCP_CLOUD_SQL_INSTANCE="radiodesignz:us-east4:radiodesignz"
```

### Production (Cloud Run / GKE) — No Proxy Needed

| Platform | Auth Method | Connection |
|----------|------------|------------|
| Cloud Run | Attached service account | Unix socket `/cloudsql/radiodesignz:us-east4:radiodesignz` |
| GKE | Workload Identity | Cloud SQL Proxy sidecar (auto-authenticated) |
| GitHub Actions | Workload Identity Federation | ADC via OIDC token |

---

## Phase 3: Database Migration

Once the Cloud SQL Proxy is running and `.env` is configured:

```bash
cd client_app/backend

# Create and run the initial migration
npx prisma migrate dev --name init

# This will:
# 1. Create the migration SQL file in prisma/migrations/
# 2. Apply the migration to Cloud SQL
# 3. Regenerate the Prisma client
```

To verify the tables were created:

```bash
# Open Prisma Studio (web-based DB viewer)
npx prisma studio
```

For production deployments:

```bash
# Deploy migrations without interactive prompts
npx prisma migrate deploy
```

---

## Phase 4: Running the Backend

### Development Mode (with hot reload)

```bash
cd client_app/backend

# Make sure Cloud SQL Proxy is running in another terminal
npm run start:dev
```

The API will be available at: `http://localhost:4000/api`

### Production Build

```bash
npm run build
npm run start:prod
```

---

## API Endpoints Reference

Base URL: `http://localhost:4000/api`

### Authentication Endpoints

#### POST `/api/auth/signup`

Register a new user account.

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "StrongP@ss1234",
  "phoneNumber": "+1234567890"  // optional
}
```

**Password Requirements:**
- Minimum 10 characters
- At least 1 lowercase letter (a-z)
- At least 1 uppercase letter (A-Z)
- At least 1 number (0-9)
- At least 1 special character (!@#$%^&*...)

**Success Response (201):**
```json
{
  "user": {
    "id": "uuid",
    "email": "john@example.com",
    "firstName": "John",
    "lastName": "Doe"
  },
  "accessToken": "eyJhbGci...",
  "refreshToken": "eyJhbGci..."
}
```

**Error Responses:**
- `400` - Validation errors (missing/invalid fields)
- `409` - Email already exists

---

#### POST `/api/auth/signin`

Authenticate with email/phone and password.

**Request Body:**
```json
{
  "identifier": "john@example.com",
  "password": "StrongP@ss1234"
}
```

The `identifier` field accepts either an email address or phone number.

**Success Response (200):**
```json
{
  "user": {
    "id": "uuid",
    "email": "john@example.com",
    "firstName": "John",
    "lastName": "Doe"
  },
  "accessToken": "eyJhbGci...",
  "refreshToken": "eyJhbGci..."
}
```

**Error Responses:**
- `400` - Validation errors
- `401` - Invalid credentials or account suspended

---

#### POST `/api/auth/refresh`

Get a new access token using a refresh token (token rotation).

**Request Body:**
```json
{
  "refreshToken": "eyJhbGci..."
}
```

**Success Response (200):**
```json
{
  "user": { "id": "...", "email": "...", "firstName": "...", "lastName": "..." },
  "accessToken": "new-access-token",
  "refreshToken": "new-refresh-token"
}
```

> **Note:** The old refresh token is revoked after use (rotation). Always store and use the new one.

---

#### POST `/api/auth/logout`

Revoke the refresh token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGci..."
}
```

**Success Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

---

#### GET `/api/auth/me`

Get the current authenticated user's profile.

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Success Response (200):**
```json
{
  "id": "uuid",
  "email": "john@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": null,
  "profilePicture": null,
  "bio": null,
  "gender": null,
  "createdAt": "2026-02-08T...",
  "lastLoginAt": "2026-02-08T...",
  "isEmailVerified": false,
  "isPhoneVerified": false,
  "status": "ACTIVE"
}
```

**Error Responses:**
- `401` - Missing/expired access token

---

## Database Schema

### `users` Table

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK, auto-generated | User ID |
| `email` | VARCHAR | UNIQUE, NOT NULL | Email address |
| `password_hash` | VARCHAR | NOT NULL | Bcrypt hash (cost 12) |
| `first_name` | VARCHAR | NOT NULL | First name |
| `last_name` | VARCHAR | NOT NULL | Last name |
| `phone_number` | VARCHAR | NULLABLE | Phone number |
| `profile_picture` | VARCHAR | NULLABLE | Cloud Storage URL |
| `cover_picture` | VARCHAR | NULLABLE | Cloud Storage URL |
| `bio` | TEXT | NULLABLE | User bio |
| `gender` | ENUM | NULLABLE | MALE/FEMALE/OTHER/PREFER_NOT_TO_SAY |
| `date_of_birth` | DATE | NULLABLE | Date of birth |
| `address_line_1` | VARCHAR | NULLABLE | Street address |
| `address_line_2` | VARCHAR | NULLABLE | Apt/Suite |
| `city` | VARCHAR | NULLABLE | City |
| `state` | VARCHAR | NULLABLE | State/Province |
| `country` | VARCHAR | NULLABLE | Country |
| `postal_code` | VARCHAR | NULLABLE | ZIP/Postal code |
| `created_at` | TIMESTAMP | DEFAULT now() | Registration time |
| `updated_at` | TIMESTAMP | Auto-updated | Last modification |
| `last_login_at` | TIMESTAMP | NULLABLE | Last sign-in time |
| `is_email_verified` | BOOLEAN | DEFAULT false | Email verified? |
| `is_phone_verified` | BOOLEAN | DEFAULT false | Phone verified? |
| `status` | ENUM | DEFAULT 'ACTIVE' | ACTIVE/INACTIVE/SUSPENDED |
| `google_id` | VARCHAR | UNIQUE, NULLABLE | Google OAuth ID |

**Indexes:** `email` (unique), `google_id` (unique)

### `refresh_tokens` Table

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PK, auto-generated | Token ID |
| `token` | VARCHAR | UNIQUE, NOT NULL | JWT refresh token |
| `user_id` | UUID | FK → users.id, CASCADE | Owner |
| `expires_at` | TIMESTAMP | NOT NULL | Expiration time |
| `created_at` | TIMESTAMP | DEFAULT now() | Creation time |
| `revoked` | BOOLEAN | DEFAULT false | Revoked flag |

**Indexes:** `user_id`, `token` (unique)

---

## Security Details

| Feature | Implementation |
|---------|---------------|
| Password hashing | Bcrypt with cost factor 12 |
| Access token | JWT, 15-minute expiration |
| Refresh token | JWT, 7-day expiration, stored in DB |
| Token rotation | Old refresh token revoked on use |
| CORS | Restricted to frontend origin only |
| Input validation | class-validator with whitelist + forbidNonWhitelisted |
| Error messages | Generic "invalid credentials" (no user enumeration) |
| Account status | Checked on every auth operation |

---

## Troubleshooting

### "Can't reach database server"

- Ensure Cloud SQL Proxy is running: `./cloud-sql-proxy YOUR_PROJECT:us-central1:radiodesignz-db`
- Check that `DATABASE_URL` port matches the proxy (default: 5432)
- Verify the `radiodesignz_app` user password is correct

### "JWT_ACCESS_SECRET is not defined"

- Ensure `.env` file exists in `client_app/backend/`
- Generate secrets: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`

### "Prisma client not generated"

```bash
cd client_app/backend
npx prisma generate
```

### "Migration failed"

- Ensure the database `radiodesignz` exists on the Cloud SQL instance
- Ensure the `radiodesignz_app` user has CREATE privileges
- Check proxy connectivity: `psql "postgresql://radiodesignz_app:PASS@localhost:5432/radiodesignz"`

### Build errors after dependency changes

```bash
cd client_app/backend
rm -rf node_modules dist
npm install
npx prisma generate
npx nest build
```

---

## Next Steps

After the backend is connected and running:

1. **Frontend Integration** - Wire `LoginModal.tsx` to call `/api/auth/signup` and `/api/auth/signin`
2. **Google OAuth** - Add `passport-google-oauth20` strategy
3. **Email Verification** - Integrate with SendGrid/GCP email
4. **Password Reset** - Time-limited reset tokens
5. **Rate Limiting** - `@nestjs/throttler` for auth endpoints
6. **RBAC Guards** - Role-based route protection per `RBAC_PERMISSIONS.md`
