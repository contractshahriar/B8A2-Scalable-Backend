# EventHive API

A scalable, modular backend for community events, ticket reservations, and role-based event organization.

> **Before submitting:** replace the placeholder deployment URL, GitHub URL, and interview-video URL below with your real links.

## Overview

EventHive is an Express 5 + TypeScript + PostgreSQL REST API. Attendees can browse events, reserve seats, view their booking history, and cancel bookings. Organizers can create, update, and delete their own events, and cannot book tickets for events they organize.

The codebase uses a feature-based layered architecture:

```text
route -> controller -> service -> repository -> PostgreSQL
```

Only repository files execute SQL. Every query is parameterized with the native `pg` driver. There is no ORM.

## Tech Stack

- Node.js 22/24 (LTS)
- TypeScript with `strict: true`
- Express 5
- PostgreSQL with the native `pg` `Pool`
- bcrypt for password hashing (12 salt rounds)
- jsonwebtoken for JWT authentication
- Zod for request validation
- Centralized error handling with a custom `AppError`

## Features

- JWT authentication with `Bearer <token>` and raw `<token>` header support
- Role-based access control for `attendee` and `organizer`
- Event search with case-insensitive partial matching on title or description
- Automatic seat inventory updates on booking and cancellation
- Transactional booking and cancellation with row locking
- Seat recalculation when an organizer changes `total_seats`
- Price history preservation: changing an event price does not alter existing bookings
- Deletion protection for events with confirmed bookings
- Database-level `CHECK`, `UNIQUE`, `NOT NULL`, and foreign-key constraints

## Project Structure

```text
.
├── schema.sql
├── .env.example
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    ├── db/
    ├── middlewares/
    ├── modules/
    │   ├── auth/
    │   ├── events/
    │   └── bookings/
    ├── types/
    └── utils/
```

Each module contains its own route, controller, service, repository, validation, and interface files.

## Setup

### 1. Install dependencies

```bash
bun install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

| Variable         | Required | Description                             |
| :--------------- | :------- | :-------------------------------------- |
| `PORT`           | Yes      | HTTP port for the API                   |
| `CLIENT_URL`     | No       | Comma-separated allowed CORS origins    |
| `DATABASE_URL`   | Yes      | PostgreSQL connection string            |
| `JWT_SECRET`     | Yes      | Random secret of at least 32 characters |
| `JWT_EXPIRES_IN` | No       | Token lifetime, for example `7d`        |

### 3. Create the database tables

Run `schema.sql` against your PostgreSQL database:

```bash
psql "$DATABASE_URL" -f schema.sql
```

The API also creates the tables on startup with `CREATE TABLE IF NOT EXISTS`.

### 4. Start the server

```bash
bun run dev
```

The API listens on `http://localhost:3000` by default.

Production build:

```bash
bun run build
bun run start
```

## API Documentation

Base URL: `http://localhost:3000/api/v1`

### Authentication header

Every protected endpoint accepts either form:

```http
Authorization: Bearer <JWT_TOKEN>
```

```http
Authorization: <JWT_TOKEN>
```

Missing, malformed, expired, or invalid tokens return `401`. A valid token with the wrong role returns `403`.

### Standard responses

Success:

```json
{
   "success": true,
   "message": "Operation description",
   "data": {}
}
```

Error:

```json
{
   "success": false,
   "message": "Validation Error",
   "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

### Endpoints

| #   | Method   | Endpoint                      | Access        | Description                          |
| :-- | :------- | :---------------------------- | :------------ | :----------------------------------- |
| 1   | `POST`   | `/api/v1/auth/signup`         | Public        | Register an attendee or organizer    |
| 2   | `POST`   | `/api/v1/auth/login`          | Public        | Log in and receive a JWT             |
| 3   | `POST`   | `/api/v1/events`              | Organizer     | Create an event                      |
| 4   | `GET`    | `/api/v1/events`              | Public        | List events; optional `?search=`     |
| 5   | `GET`    | `/api/v1/events/:id`          | Public        | Get one event with organizer details |
| 6   | `PATCH`  | `/api/v1/events/:id`          | Event owner   | Update an event                      |
| 7   | `DELETE` | `/api/v1/events/:id`          | Event owner   | Delete an event                      |
| 8   | `POST`   | `/api/v1/bookings`            | Authenticated | Book event tickets                   |
| 9   | `GET`    | `/api/v1/bookings`            | Authenticated | List the caller's bookings           |
| 10  | `PATCH`  | `/api/v1/bookings/:id/cancel` | Booking owner | Cancel a booking                     |

#### 1. Sign up

```http
POST /api/v1/auth/signup
Content-Type: application/json

{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional and defaults to `attendee`.

#### 2. Log in

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

#### 3. Create an event

```http
POST /api/v1/events
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

The organizer id is taken from the JWT, never from the request body. `available_seats` is initialized to `total_seats`.

#### 4. List and search events

```http
GET /api/v1/events
GET /api/v1/events?search=TypeScript
```

Results are ordered by `created_at` descending. An empty result returns `200` with `"data": []`.

#### 5. Get a single event

```http
GET /api/v1/events/1
```

The response includes a nested `organizer` object with `id`, `name`, and `email`.

#### 6. Update an event

```http
PATCH /api/v1/events/1
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

Only supplied fields are changed. When `total_seats` changes, `available_seats` becomes `new_total_seats - confirmed_tickets_sold`. The request is rejected with `400` if the new total is below the number of tickets already sold.

#### 7. Delete an event

```http
DELETE /api/v1/events/1
Authorization: Bearer <JWT_TOKEN>
```

An event with confirmed bookings cannot be deleted (`400`). Cancelled bookings are removed with the event through `ON DELETE CASCADE`.

#### 8. Book tickets

```http
POST /api/v1/bookings
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "event_id": 1,
  "tickets_booked": 2
}
```

Business rules:

1. The event must exist (`404`).
2. Organizers cannot book their own events (`403`).
3. Past events cannot be booked (`400`).
4. Enough seats must be available (`400`).
5. `total_price` is calculated as `tickets_booked * event.price`.
6. `available_seats` is decremented atomically.

#### 9. List your bookings

```http
GET /api/v1/bookings
Authorization: Bearer <JWT_TOKEN>
```

Only the authenticated user's bookings are returned, newest first, with a nested `event` object containing `id`, `title`, `date`, and `location`.

#### 10. Cancel a booking

```http
PATCH /api/v1/bookings/1/cancel
Authorization: Bearer <JWT_TOKEN>
```

Rules:

1. The booking must exist (`404`).
2. The booking must belong to the caller (`403`).
3. An already cancelled booking returns `409`.
4. A booking cannot be cancelled after the event has started (`400`).
5. Successful cancellation restores `tickets_booked` to the event's `available_seats`.

### HTTP status codes

| Status | Meaning                                                                                      |
| :----- | :------------------------------------------------------------------------------------------- |
| `200`  | Successful `GET`, `PATCH`, or `DELETE`                                                       |
| `201`  | Successful resource creation                                                                 |
| `400`  | Validation failure, insufficient seats, past event, invalid seat update, or blocked deletion |
| `401`  | Missing, malformed, expired, or invalid JWT                                                  |
| `403`  | Wrong role, organizer booking their own event, or resource owned by another user             |
| `404`  | Event, booking, or route not found                                                           |
| `409`  | Duplicate email or conflicting state such as an already cancelled booking                    |
| `500`  | Unexpected server or database failure                                                        |

## Live Deployment

> Replace this placeholder with your real deployment URL before submitting.

- API: [https://eventhive-api.onrender.com](https://eventhive-api.onrender.com)
- GitHub: [https://github.com/yourusername/eventhive-api](https://github.com/yourusername/eventhive-api)

## Interview Video

> Replace this placeholder with your public Google Drive or YouTube Unlisted link before submitting.

- Video: [https://youtu.be/REPLACE_WITH_VIDEO_ID](https://youtu.be/REPLACE_WITH_VIDEO_ID)

The video answers two of the five technical interview questions and is between 2 and 4 minutes per answer.

## Submission Checklist

- [ ] Public GitHub repository
- [ ] Live API deployment on Render, Railway, or Vercel
- [ ] PostgreSQL database hosted on Neon, Supabase, or Aiven
- [ ] `schema.sql` included
- [ ] `.env.example` included
- [ ] Public interview video link
- [ ] At least 10 meaningful commits

## Academic Integrity

This project is original work. Do not submit copied code or read interview answers verbatim from a script.
