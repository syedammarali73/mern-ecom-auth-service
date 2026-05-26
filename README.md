# Auth Service

A production-ready authentication and user management microservice built with **Node.js**, **TypeScript**, **Express**, **PostgreSQL**, and **Drizzle ORM**.

This service is designed for a **microservice architecture**, providing secure authentication, JWT-based authorization, refresh token rotation, tenant management, and JWKS-based public key verification.

---

# Features

* User registration and authentication
* Secure JWT authentication using:

  * **RS256 Access Tokens**
  * **HS256 Refresh Tokens**
* Refresh token rotation & revocation
* HTTP-only cookie authentication
* JWKS-based token verification
* Multi-tenant management support
* Role-based protected routes
* PostgreSQL persistence with Drizzle ORM
* Structured logging with Winston
* Fully tested using Jest & Supertest
* Docker support for development and production
* ESLint + Prettier configured
* TypeScript-first architecture

---

# Architecture Overview

This service acts as the centralized authentication provider inside a microservice ecosystem.

## Responsibilities

* Authenticate users
* Issue and validate tokens
* Manage refresh sessions
* Expose JWKS endpoint for downstream services
* Provide tenant and user management APIs
* Handle token revocation and rotation

---

# Tech Stack

| Category         | Technology        |
| ---------------- | ----------------- |
| Runtime          | Node.js           |
| Language         | TypeScript        |
| Framework        | Express.js        |
| Database         | PostgreSQL        |
| ORM              | Drizzle ORM       |
| Authentication   | JWT + JWKS        |
| Validation       | express-validator |
| Logging          | Winston           |
| Testing          | Jest + Supertest  |
| Linting          | ESLint            |
| Formatting       | Prettier          |
| Containerization | Docker            |

---

# Project Structure

```txt
src/
├── app.ts                 # Express app configuration
├── server.ts              # Application bootstrap
├── config/                # Environment & logger config
├── db/                    # Database setup & schema
├── routes/                # API routes
├── middleware/            # Auth & validation middleware
├── services/              # Business logic
├── repositories/          # Database access layer
├── utils/                 # Shared utilities
├── constants/             # Application constants
└── types/                 # Shared TypeScript types

public/
└── .well-known/
    └── jwks.json          # JWKS endpoint

certs/
├── private.pem            # RSA private key
└── public.pem             # RSA public key

tests/                     # Integration & API tests
drizzle/                   # SQL migrations
```

---

# Requirements

Before running the service, ensure you have:

* Node.js version matching `.nvmrc`
* PostgreSQL database
* npm or compatible package manager

---

# Environment Variables

Create a `.env` file in the project root:

```env
# Server
PORT=5501
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=auth
DB_USER=postgres
DB_PASSWORD=postgres

# Refresh Token Secret (HS256)
REFRESH_TOKEN_SECRET=your-super-secure-secret

# Access Token Private Key (RS256)
PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----\n"

# JWKS Endpoint
JWKS_URI=http://localhost:5501/.well-known/jwks.json
```

## Notes

* `PRIVATE_KEY` must match the public key exposed in `jwks.json`
* On Windows, multiline PEM values should use `\n`
* Never commit production secrets to source control

---

# Installation

## Clone Repository

```bash
git clone <repository-url>
cd auth-service
```

## Install Dependencies

```bash
npm install
```

---

# Running the Service

## Development Mode

```bash
npm run dev
```

## Production Build

```bash
npm run build
npm start
```

---

# Health Check

```http
GET /
```

Response:

```json
{
  "message": "Welcome to auth service"
}
```

---

# Authentication Flow

## Access Token

* Algorithm: `RS256`
* Expiry: `1 hour`
* Signed using RSA private key
* Verified using JWKS public key
* Used for accessing protected APIs

## Refresh Token

* Algorithm: `HS256`
* Expiry: `1 year`
* Stored in PostgreSQL
* Supports token rotation
* Supports token revocation

---

# Token Storage

The service stores authentication tokens as secure HTTP-only cookies:

| Cookie       | Expiry |
| ------------ | ------ |
| accessToken  | 1 hour |
| refreshToken | 1 year |

---

# Authentication Methods

Clients can authenticate using:

## Authorization Header

```http
Authorization: Bearer <access-token>
```

## HTTP-only Cookies

Automatically sent by the browser.

---

# API Endpoints

## Base URL

```txt
http://localhost:<PORT>
```

---

# Auth Routes

## Register User

```http
POST /auth/register
```

### Request Body

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Response

```json
{
  "id": 1
}
```

### Side Effects

* Creates user
* Sets accessToken cookie
* Sets refreshToken cookie

---

## Login

```http
POST /auth/login
```

### Request Body

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

---

## Get Current User

```http
GET /auth/self
```

### Authentication Required

Returns the currently authenticated user.

---

## Refresh Tokens

```http
POST /auth/refresh
```

### Behavior

* Validates refresh token
* Rotates refresh token
* Revokes previous session
* Issues new tokens

---

## Logout

```http
POST /auth/logout
```

### Behavior

* Deletes refresh token session
* Clears authentication cookies

---

# Tenant Routes (Admin Only)

| Method | Endpoint       |
| ------ | -------------- |
| POST   | `/tenants`     |
| GET    | `/tenants`     |
| GET    | `/tenants/:id` |
| PATCH  | `/tenants/:id` |
| DELETE | `/tenants/:id` |

---

# User Routes (Admin Only)

| Method | Endpoint |
| ------ | -------- |
| POST   | `/users` |

---

# Database & Migrations

## Generate Migration

```bash
npx drizzle-kit generate
```

## Run Migration

```bash
npx drizzle-kit migrate
```

## Schema Location

```txt
src/db/schema.ts
```

---

# RSA Keys & JWKS

## Generate RSA Keys

```bash
node scripts/generateKeys.mjs
```

Generated files:

```txt
certs/private.pem
certs/public.pem
```

---

# JWKS Endpoint

```txt
/.well-known/jwks.json
```

Ensure:

1. `PRIVATE_KEY` matches `private.pem`
2. `jwks.json` contains the corresponding public key
3. `JWKS_URI` points to the correct endpoint

---

# Testing

## Run Tests

```bash
npm test
```

## Watch Mode

```bash
npm run test:watch
```

---

# Linting & Formatting

## Lint

```bash
npm run lint
```

## Auto Fix Lint Issues

```bash
npm run lint:fix
```

## Format Check

```bash
npm run format:check
```

## Auto Format

```bash
npm run format:fix
```

---

# Docker Support

## Development Image

```bash
docker build -f docker/dev/DockerFile -t auth-service:dev .
```

## Production Image

```bash
docker build -f docker/prod/Dockerfile -t auth-service:prod .
```

---

# Security Considerations

* Use strong secrets in production
* Store private keys securely
* Enable HTTPS in production
* Use secure cookie settings
* Rotate secrets periodically
* Never expose private RSA keys
* Configure proper CORS policies

---

# Future Improvements

* OAuth2 / OpenID Connect support
* Email verification
* Password reset flow
* MFA / 2FA authentication
* Redis session caching
* Rate limiting
* API documentation using Swagger/OpenAPI
* Event-driven auth events via Kafka/RabbitMQ

---

# Known Configuration Improvements

The following areas can be standardized further:

1. Unify `DATABASE_URL` usage across runtime and Drizzle
2. Align `.env.example` with actual runtime requirements
3. Consolidate JWT-related environment variables
4. Separate development/test/production configurations cleanly

---

# License

MIT
