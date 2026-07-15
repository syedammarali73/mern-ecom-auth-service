# MERN E-Commerce Auth Service

Auth Service is a prodcution-oriented authentication, authorization and user-management microservice built with Node.js, Express.js, TypeScript, PostgreSQL, and Drizzle ORM. It provides secure authentication, role-boled authorization, and multi-tenant user management through a modular, scalable architecture following clean architecture principles.

This service implements JWT-based authentication with RS256 access tokens and refresh token rotation, enabling secure session management for modern web application. It supports role=based control (RBAC), tenant-aware user management, request validation, centralized error handling, automated testing with Jest and Supertest and CI/CD using Github Actions.

> Status: In development

<p align="center">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-LTS-339933?logo=node.js">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white">
  <img alt="Express" src="https://img.shields.io/badge/Express-000000?logo=express">
  <img alt="Drizzle ORM" src="https://img.shields.io/badge/Drizzle-ORM-C5F74F">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white">
  <img alt="Jest" src="https://img.shields.io/badge/Jest-C21325?logo=jest&logoColor=white">
</p>

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
    - [Prerequisites](#prerequisites)
    - [Environment Variables](#environment-variables)
- [Database and Migrations](#database-and-migrations)
- [RSA Keys and JWKS](#rsa-keys-and-jwks)
- [API Reference](#api-reference)
    - [Auth](#auth)
    - [Tenants](#tenants)
    - [Users](#users)
- [Authentication Model](#authentication-model)
- [Testing and Quality](#testing-and-quality)
- [Docker](#docker)
- [Security Notes](#security-notes)
- [Future Improvements](#future-improvements)

## Overview

This project serves as a centralized authentication and user management service designed for modern web applications and microservice-based systems. It provides a secure foundation for managing users, authentication, authorization, and tenant-based access while exposing RESTful APIs that can be consumed by multiple client applications or backend services.

The service follows a modular layered architecture, separating controllers, services, repositories, middleware, and utilities to promote maintainability, scalability, and testability. It leverages TypeScript for type safety, PostgreSQL with Drizzle ORM for efficient data access, and JWT-based authentication using RS256 access tokens and refresh token rotation to enhance security.

Key capabilities include user registration and authentication, role-based access control (RBAC), tenant management, secure password handling, request validation, centralized error handling, automated testing, and CI/CD workflows. The project also incorporates modern development practices such as dependency injection, code quality analysis, containerized development with Docker, and GitHub Actions for continuous integration.

The architecture is designed to be extensible, allowing additional services such as notification systems, API gateways, admin dashboards, or other business microservices to integrate seamlessly with the authentication service as the central identity provider.

## Features

### Authentication

- ✅ User registration and login.
- ✅ JWT authentication using RS256 Access Tokens.
- ✅ Refresh token generation and rotation.
- ✅ HTTP-only cookie authentication.
- ✅ Password hashing with bcrypt.
- ✅ Secure logout with refresh token revocation.

## Authorization

- ✅ Role-Based Access Control (RBAC).
- ✅ Route protection using authentication middleware.
- ✅ Permission-based access control for protected resources.

### User Management

- ✅ Create, Retrive, update and manage user accounts.
- ✅ User profile management.
- ✅ Input validation and sanitization.
- ✅ Searching, filtering, sorting and Pagination.

### Multi-Tenant Architecture

- ✅ Multi-tenant architecture.
- ✅ Tenant CRUD operations.
- ✅ User-to-tenant association.
- ✅ Tenant-aware resource management.

### Database

- ✅ PostgreSQL integration.
- ✅ Drizzle ORM type-safe queries.
- ✅ Relational database schema and migrations.

### API & Architecture

- ✅ RESTful API Design.
- ✅ Layered architecture (Controllers, Services, Repositories).
- ✅ Dependency Injection.
- ✅ Centralized error handling.
- ✅ Environment-based configuration.

### Testing & Quality Assurance

- ✅ Unit and integration testing with Jest and Supertest.
- ✅ API endpoint testing.
- ✅ JWKS-based token verification.
- ✅ ESLint and Prettier configuration.
- ✅ SonarCloud code quality analysis.

### DevOps & Deployment

- ✅ Docker development environment.
- ✅ GitHub Actions (CI) pipeline.
- ✅ Automated linting and test execution on pull requests.

## Tech Stack

| Area              | Tooling                                 |
| ----------------- | --------------------------------------- |
| Runtime           | Node.js                                 |
| Framework         | Express 5                               |
| Language          | TypeScript                              |
| Database          | PostgreSQL                              |
| ORM               | Drizzle ORM                             |
| Authentication    | JWT, `jsonwebtoken`, `jose`, `jwks-rsa` |
| Validation        | `express-validator`                     |
| Logging           | Winston                                 |
| Testing           | Jest, Supertest                         |
| Developer tooling | ESLint, Prettier, Husky, lint-staged    |

## Architecture

The application follows a layered architecture:

- **Routes** map HTTP endpoints to controller methods.
- **Controllers** handle request validation results, responses, and error forwarding.
- **Services** contain business rules such as user creation and token handling.
- **Repositories** isolate database access from business logic.
- **Middleware** handles authentication, authorization, token parsing, and errors.
- **Drizzle schema** defines PostgreSQL tables and relations.

### Architecture Diagrams

The diagrams below live in [`docs/`](./docs) and document the main service flows.

#### High-level architecture

<p align="center">
  <img src="./docs/High-Level-Architecture%20Diagram.svg" alt="High-level architecture" width="1200">
</p>

<p align="center">
  <img src="./docs/Architecture.svg" alt="High-level architecture" width="1000">
</p>

### Authentication Flow

<p align="center">
  <img src="./docs/Authentication%20Flow.svg" alt="Authentication flow" width="1200">
</p>

### Refresh Token Flow

<p align="center">
  <img src="./docs/Refresh-Token-Flow.svg" alt="Refresh token flow" width="500">
</p>

### Request Life Cycle

<p align="center">
  <img src="./docs/Request%20Lifecycle.svg" alt="Request lifecycle" width="1000">
</p>

### ERD

<p align="center">
  <img src="./docs/db-schema.svg" alt="Database schema" width="1200">
</p>

### RBAC Diagram

<p align="center">
  <img src="./docs/RBAC%20Diagram.svg" alt="RBAC diagram" width="1200">
</p>

## Project Structure

```text
.
|-- certs/                  # RSA key files used for token signing
|-- docker/                 # Development and production Dockerfiles
|-- docs/                   # Architecture and flow diagrams
|-- drizzle/                # Generated database migrations
|-- public/
|   `-- .well-known/
|       `-- jwks.json       # Public JWKS document
|-- scripts/                # Utility scripts for key and JWKS generation
|-- src/
|   |-- app.ts              # Express app configuration
|   |-- server.ts           # Server bootstrap
|   |-- config/             # Environment and logger configuration
|   |-- constants/          # Shared constants such as roles
|   |-- controllers/        # HTTP request handlers
|   |-- db/                 # Drizzle connection and schema
|   |-- middlewares/        # Auth, RBAC, token, and error middleware
|   |-- repositories/       # Database access layer
|   |-- routes/             # Express route definitions
|   |-- services/           # Business logic
|   |-- types/              # Shared TypeScript types
|   `-- validators/         # Request validators
`-- tests/                  # Integration tests
```

## Getting Started

### Prerequisites

- Node.js matching [`.nvmrc`](./.nvmrc)
- npm
- PostgreSQL

### Install Dependencies

```bash
npm install
```

### Configure Environment

Create an environment file for the mode you want to run. The app loads `.env.<NODE_ENV>`, so development uses `.env.dev` and tests use `.env.test`.

```bash
cp .env.example .env.dev
```

Then fill in the required values documented below.

### Run in Development

```bash
npm run dev
```

The health endpoint is available at:

```http
GET /
```

Response:

```text
Welcome to auth service
```

### Build for Production

```bash
npm run build
```

The compiled entrypoint is emitted under `dist/src/server.js`:

```bash
node dist/src/server.js
```

### Environment Variables

The runtime configuration is loaded from `.env.<NODE_ENV>`.

| Variable               | Required  | Description                                              |
| ---------------------- | --------- | -------------------------------------------------------- |
| `PORT`                 | Yes       | HTTP port for the service                                |
| `NODE_ENV`             | Yes       | Runtime mode, for example `dev`, `test`, or `production` |
| `DB_HOST`              | Yes       | PostgreSQL host                                          |
| `DB_PORT`              | Yes       | PostgreSQL port                                          |
| `DB_NAME`              | Yes       | PostgreSQL database name                                 |
| `DB_USER`              | Yes       | PostgreSQL user                                          |
| `DB_PASSWORD`          | Yes       | PostgreSQL password                                      |
| `REFRESH_TOKEN_SECRET` | Yes       | HS256 secret for refresh tokens                          |
| `JWKS_URI`             | Yes       | Public JWKS URL used to verify access tokens             |
| `PRIVATE_KEY`          | Yes       | RSA private key used to sign access tokens               |
| `URL_ORIGIN`           | Yes       | Allowed CORS origin for browser clients                  |
| `IS_TEST_DB`           | Test only | Must be `true` when `NODE_ENV=test`                      |

Example:

```env
PORT=5501
NODE_ENV=dev
DB_HOST=localhost
DB_PORT=5432
DB_NAME=auth
DB_USER=postgres
DB_PASSWORD=postgres
REFRESH_TOKEN_SECRET=replace-with-a-long-random-secret
JWKS_URI=http://localhost:5501/.well-known/jwks.json
PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----\n"
URL_ORIGIN=http://localhost:3000
```

Keep production secrets out of source control. On Windows, store multiline PEM values with escaped `\n` line breaks.

## Database and Migrations

The schema is defined in [`src/db/schema.ts`](./src/db/schema.ts). The current tables are:

- `tenants`
- `users`
- `refreshTokens`

Generate a migration after schema changes:

```bash
npx drizzle-kit generate
```

Apply migrations:

```bash
npx drizzle-kit migrate
```

## RSA Keys and JWKS

Generate RSA keys:

```bash
node scripts/generateKeys.mjs
```

This creates:

```text
certs/private.pem
certs/public.pem
```

Convert the public key to JWKS:

```bash
node scripts/convertPemToJwk.mjs
```

The JWKS document is served statically from:

```http
GET /.well-known/jwks.json
```

The `PRIVATE_KEY` value must correspond to the public key published in `public/.well-known/jwks.json`.

## API Reference

### Endpoint Summary

| Module  | Method | Endpoint                 | Access                 |
| ------- | ------ | ------------------------ | ---------------------- |
| Health  | GET    | `/`                      | Public                 |
| JWKS    | GET    | `/.well-known/jwks.json` | Public                 |
| Auth    | POST   | `/auth/register`         | Public                 |
| Auth    | POST   | `/auth/login`            | Public                 |
| Auth    | GET    | `/auth/self`             | Authenticated          |
| Auth    | POST   | `/auth/refresh`          | Refresh token required |
| Auth    | POST   | `/auth/logout`           | Authenticated          |
| Tenants | POST   | `/tenants`               | Admin                  |
| Tenants | GET    | `/tenants`               | Admin                  |
| Tenants | GET    | `/tenants/:id`           | Admin                  |
| Tenants | PATCH  | `/tenants/:id`           | Admin                  |
| Tenants | DELETE | `/tenants/:id`           | Admin                  |
| Users   | POST   | `/users`                 | Admin                  |
| Users   | GET    | `/users`                 | Admin                  |
| Users   | PATCH  | `/users/:id`             | Admin                  |

**Base URL:**

```text
http://localhost:<PORT>
```

Protected endpoints accept an access token either in the HTTP-only `accessToken` cookie or as a bearer token:

```http
Authorization: Bearer <access-token>
```

Error responses use the centralized error format:

```json
{
    "errors": [
        {
            "ref": "error-reference-id",
            "type": "Error",
            "msg": "Error message",
            "path": "/request/path",
            "method": "GET",
            "location": "server"
        }
    ]
}
```

**Roles:**

- `customer`
- `manager`
- `admin`

## Auth

### Register

```http
POST /auth/register
```

**Description:**
Creates a new customer account.

**Authentication:**
None.

**Request body:**

```json
{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "password123"
}
```

**Success Response:**

```http
201 Created
```

```json
{
    "id": 1
}
```

**Response cookies:**

- `accessToken`
- `refreshToken`

**Possible Errors**

| Status | Description                    |
| ------ | ------------------------------ |
| 400    | Validation failed              |
| 409    | Email already exists           |
| 500    | Token creation or server error |

**Side Effects:**

- Creates a user record.
- Hashes the password.
- Assigns the default `customer` role.
- Persists a refresh-token record.
- Sets HTTP-only `accessToken` and `refreshToken` cookies.

### Login

```http
POST /auth/login
```

**Description:**
Authenticates a user with email and password.

**Authentication:**
None.

**Request body:**

```json
{
    "email": "john@example.com",
    "password": "password123"
}
```

**Success Response:**

```http
200 OK
```

```json
{
    "id": 1
}
```

**Response cookies:**

- `accessToken`
- `refreshToken`

**Possible Errors**

| Status | Description                    |
| ------ | ------------------------------ |
| 400    | Validation failed              |
| 401    | Email or password is incorrect |
| 500    | Token creation or server error |

**Side Effects:**

- Verifies the stored password hash.
- Persists a refresh-token record.
- Sets HTTP-only `accessToken` and `refreshToken` cookies.

### Get Current User

```http
GET /auth/self
```

**Description:**
Returns the authenticated user's profile and tenant information.

**Authentication:**
Required. Send a valid access token.

**Request body:**
None.

**Success Response:**

```http
200 OK
```

```json
{
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "customer",
    "tenant": {
        "id": 1,
        "name": "Acme Store",
        "address": "123 Market Street",
        "createdAt": "2026-07-15T10:00:00.000Z",
        "updatedAt": "2026-07-15T10:00:00.000Z"
    }
}
```

For users without a tenant, `tenant` is `null`.

**Possible Errors**

| Status | Description                |
| ------ | -------------------------- |
| 400    | Invalid auth token payload |
| 401    | Missing or invalid token   |
| 404    | User not found             |

**Side Effects:**

- None.

### Refresh Tokens

```http
POST /auth/refresh
```

**Description:**
Issues a new access token and rotates the refresh token.

**Authentication:**
Required. Send a valid `refreshToken` cookie.

**Request body:**
None.

**Success Response:**

```http
200 OK
```

```json
{
    "id": 1
}
```

**Response cookies:**

- `accessToken`
- `refreshToken`

**Possible Errors**

| Status | Description                        |
| ------ | ---------------------------------- |
| 400    | User linked to token was not found |
| 401    | Missing, invalid, or revoked token |
| 500    | Token creation or server error     |

**Side Effects:**

- Creates a new persisted refresh-token record.
- Deletes the old refresh-token record.
- Sets new HTTP-only `accessToken` and `refreshToken` cookies.

### Logout

```http
POST /auth/logout
```

**Description:**
Logs out the authenticated user and revokes the current refresh token.

**Authentication:**
Required. Send valid `accessToken` and `refreshToken` cookies.

**Request body:**
None.

**Success Response:**

```http
200 OK
```

```json
{}
```

**Possible Errors**

| Status | Description                       |
| ------ | --------------------------------- |
| 401    | Missing or invalid access token   |
| 401    | Missing or invalid refresh token  |
| 500    | Server error while deleting token |

**Side Effects:**

- Deletes the refresh-token record.
- Clears the `accessToken` cookie.
- Clears the `refreshToken` cookie.

## Tenants

All Tenant routes are admin-only.

| Method | Endpoint     |
| ------ | ------------ |
| POST   | /tenants     |
| GET    | /tenants     |
| GET    | /tenants/:id |
| PATCH  | /tenants/:id |
| DELETE | /tenants/:id |

### Create Tenant

```http
POST /tenants
```

**Description:**
Creates a tenant.

**Authentication:**
Required. Admin access token only.

**Request body:**

```json
{
    "name": "Acme Store",
    "address": "123 Market Street"
}
```

**Success Response:**

```http
201 Created
```

```json
{
    "id": 1
}
```

**Possible Errors**

| Status | Description              |
| ------ | ------------------------ |
| 400    | Validation failed        |
| 400    | Failed to create tenant  |
| 401    | Missing or invalid token |
| 403    | User is not an admin     |

**Side Effects:**

- Creates a tenant record.

### List Tenants

```http
GET /tenants
```

**Description:**
Returns a paginated list of tenants. Supports partial search by tenant name or address.

**Authentication:**
Required. Admin access token only.

Query parameters:

| Name          | Required | Default | Description                     |
| ------------- | -------- | ------- | ------------------------------- |
| `currentPage` | No       | `1`     | Page number                     |
| `perPage`     | No       | `6`     | Number of tenants per page      |
| `q`           | No       | `""`    | Search text for name or address |

**Request body:**
None.

**Success Response:**

```http
200 OK
```

```json
{
    "currentPage": 1,
    "perPage": 6,
    "total": 2,
    "data": [
        {
            "id": 2,
            "name": "Tenant Two",
            "address": "Address Two",
            "createdAt": "2026-07-15T10:00:00.000Z",
            "updatedAt": "2026-07-15T10:00:00.000Z"
        },
        {
            "id": 1,
            "name": "Tenant One",
            "address": "Address One",
            "createdAt": "2026-07-15T09:00:00.000Z",
            "updatedAt": "2026-07-15T09:00:00.000Z"
        }
    ]
}
```

**Possible Errors**

| Status | Description              |
| ------ | ------------------------ |
| 401    | Missing or invalid token |
| 403    | User is not an admin     |
| 500    | Server error             |

**Side Effects:**

- None.

### Get Tenant By ID

```http
GET /tenants/:id
```

**Description:**
Returns a tenant by ID.

**Authentication:**
Required. Admin access token only.

Path parameters:

| Name | Description |
| ---- | ----------- |
| `id` | Tenant ID   |

**Request body:**
None.

**Success Response:**

```http
200 OK
```

```json
{
    "id": 1
}
```

**Possible Errors**

| Status | Description              |
| ------ | ------------------------ |
| 401    | Missing or invalid token |
| 403    | User is not an admin     |
| 404    | Tenant not found         |

**Side Effects:**

- None.

### Update Tenant

```http
PATCH /tenants/:id
```

**Description:**
Updates one or more tenant fields.

**Authentication:**
Required. Admin access token only.

Path parameters:

| Name | Description |
| ---- | ----------- |
| `id` | Tenant ID   |

**Request body:**

```json
{
    "name": "Updated Store",
    "address": "456 Market Street"
}
```

At least one field is required.

**Success Response:**

```http
200 OK
```

```json
{
    "id": 1,
    "name": "Updated Store",
    "address": "456 Market Street",
    "createdAt": "2026-07-15T09:00:00.000Z",
    "updatedAt": "2026-07-15T10:00:00.000Z"
}
```

**Possible Errors**

| Status | Description              |
| ------ | ------------------------ |
| 400    | Empty update payload     |
| 401    | Missing or invalid token |
| 403    | User is not an admin     |
| 404    | Tenant not found         |

**Side Effects:**

- Updates the tenant record.
- Updates the tenant `updatedAt` timestamp.

### Delete Tenant

```http
DELETE /tenants/:id
```

**Description:**
Deletes a tenant by ID.

**Authentication:**
Required. Admin access token only.

Path parameters:

| Name | Description |
| ---- | ----------- |
| `id` | Tenant ID   |

**Request body:**
None.

**Success Response:**

```http
204 No Content
```

```json
{}
```

**Possible Errors**

| Status | Description              |
| ------ | ------------------------ |
| 401    | Missing or invalid token |
| 403    | User is not an admin     |
| 404    | Tenant not found         |
| 500    | Server error             |

**Side Effects:**

- Deletes the tenant record.

## Users

All Users routes are admin-only.

| Method | Endpoint   |
| ------ | ---------- |
| POST   | /users     |
| GET    | /users     |
| PATCH  | /users/:id |

### Create User

```http
POST /users
```

**Description:**
Creates a user account. Admin users can create users with explicit roles.

**Authentication:**
Required. Admin access token only.

**Request body:**

```json
{
    "firstName": "Jane",
    "lastName": "Doe",
    "email": "jane@example.com",
    "password": "password123",
    "role": "manager",
    "tenant": 1
}
```

**Success Response:**

```http
201 Created
```

```json
{
    "id": 1
}
```

**Possible Errors**

| Status | Description              |
| ------ | ------------------------ |
| 400    | Validation failed        |
| 401    | Missing or invalid token |
| 403    | User is not an admin     |
| 409    | Email already exists     |

**Side Effects:**

- Creates a user record.
- Hashes the password.
- Stores `tenant` for non-admin users when provided.
- Does not store a tenant for users with the `admin` role.

### List Users

```http
GET /users
```

**Description:**
Returns a paginated list of users with tenant details. Supports search and role filtering.

**Authentication:**
Required. Admin access token only.

Query parameters:

| Name          | Required | Default | Description                                 |
| ------------- | -------- | ------- | ------------------------------------------- |
| `currentPage` | No       | `1`     | Page number                                 |
| `perPage`     | No       | `6`     | Number of users per page                    |
| `q`           | No       | `""`    | Search text for full name or email          |
| `role`        | No       | `""`    | Filter by `admin`, `manager`, or `customer` |

**Request body:**
None.

**Success Response:**

```http
200 OK
```

```json
{
    "currentPage": 1,
    "perPage": 6,
    "total": 1,
    "data": [
        {
            "id": 1,
            "firstName": "Jane",
            "lastName": "Doe",
            "email": "jane@example.com",
            "role": "manager",
            "tenant": {
                "id": 1,
                "name": "Acme Store",
                "address": "123 Market Street",
                "createdAt": "2026-07-15T09:00:00.000Z",
                "updatedAt": "2026-07-15T09:00:00.000Z"
            }
        }
    ]
}
```

For users without a tenant, `tenant` is `null`.

**Possible Errors**

| Status | Description              |
| ------ | ------------------------ |
| 401    | Missing or invalid token |
| 403    | User is not an admin     |
| 500    | Server error             |

**Side Effects:**

- None.

### Update User

```http
PATCH /users/:id
```

**Description:**
Updates one or more user fields.

**Authentication:**
Required. Admin access token only.

Path parameters:

| Name | Description |
| ---- | ----------- |
| `id` | User ID     |

**Request body:**

```json
{
    "firstName": "Jane",
    "lastName": "Smith",
    "email": "jane.smith@example.com",
    "role": "manager",
    "tenant": 1
}
```

All fields are optional, but non-admin users must have a tenant. When `role` is updated to `admin`, the stored tenant is cleared.

**Success Response:**

```http
200 OK
```

```json
{
    "id": 1,
    "firstName": "Jane",
    "lastName": "Smith",
    "email": "jane.smith@example.com",
    "password": "$2b$10$hashed-password",
    "role": "manager",
    "tenant": 1,
    "createdAt": "2026-07-15T09:00:00.000Z",
    "updatedAt": "2026-07-15T09:00:00.000Z"
}
```

**Possible Errors**

| Status | Description                       |
| ------ | --------------------------------- |
| 400    | Validation failed                 |
| 400    | Invalid URL parameter             |
| 400    | Tenant is required for non-admins |
| 401    | Missing or invalid token          |
| 403    | User is not an admin              |
| 404    | User not found                    |
| 500    | Failed to update user in database |

**Side Effects:**

- Updates the user record.
- Clears `tenant` when the user's role becomes `admin`.

## Authentication Model

### Access Tokens

- Signed with RS256
- Default cookie lifetime: 1 hour
- Stored in an HTTP-only `accessToken` cookie
- Can also be provided as a bearer token:

```http
Authorization: Bearer <access-token>
```

### Refresh Tokens

- Signed with HS256
- Default cookie lifetime: 1 year
- Stored in an HTTP-only `refreshToken` cookie
- Persisted in the `refreshTokens` table
- Rotated on refresh
- Deleted on logout

### Roles

Roles are defined in [`src/constants/index.ts`](./src/constants/index.ts):

- `customer`
- `admin`
- `manager`

Admin-only routes use the `authenticate` and `canAccess([Roles.ADMIN])` middleware chain.

## Testing and Quality

Run the full test suite with coverage:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Run linting:

```bash
npm run lint
```

Fix lint issues in `src`:

```bash
npm run lint:fix
```

Check formatting:

```bash
npm run format:check
```

Format source files:

```bash
npm run format:fix
```

## Docker

Build the development image:

```bash
docker build -f docker/dev/DockerFile -t auth-service:dev .
```

Build the production image:

```bash
docker build -f docker/prod/Dockerfile -t auth-service:prod .
```

## Future Improvements

- Email Verification.
- Forgot Password & Password Reset.
- Add Redis Integration.
- Add Rate Limiting.
- Multi-Factor Authentication (MFA).
- API Gateway Integration.
- Add Event-driven auth events via Kafka/RabbitMQ.

## License

ISC
