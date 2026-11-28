# EventHive API

EventHive is a REST API for events and seat reservations. It has two roles: `attendee` and `organizer`. Attendees can browse events, reserve seats, view their reservations, and cancel reservations. Organizers can create and manage their own events. Organizers cannot reserve seats for their own events.

- Live API: [https://the-eventhive.vercel.app](https://the-eventhive.vercel.app)
- API base: `https://the-eventhive.vercel.app/api/v1`
- Source: [GitHub](https://github.com/contractshahriar/B8A2-Scalable-Backend)

## Tech Stack

- node v24 LTS (compatible with 22+): runtime for the API
- typescript v5.9: type safety with `strict: true`
- express v5.3: routing and HTTP request handling
- pg v8.23: native PostgreSQL access through a `Pool` (no ORM)
- bcrypt v6: password hashing with 12 salt rounds
- jsonwebtoken v9: JWT-based authentication
- zod v4.6: request validation
- http-status-codes v2.3: readable HTTP status constants
- @biomejs/biome v2.6: linting and formatting
- tsup v9: production bundling

## Features

- JWT authentication with `Bearer <token>` or raw `<token>` header support
- Role-based access control for `attendee` and `organizer`
- Case-insensitive partial search on title or description
- Automatic seat updates on reservation and cancellation
- Transactional reservation and cancellation with row locks
- Seat recalculation when an organizer changes `total_seats`
- Price history preservation: a price change does not alter prior reservations
- Deletion block for events with confirmed reservations

## Architecture

Requests pass through route, controller, service, and repository layers. Repositories are the only place with SQL. Every query passes values as parameters. Seat changes run in transactions with row locks. There is no ORM.

```text
route -> controller -> service -> repository -> PostgreSQL
```

## Project Structure

```text
.
├── .env.example
├── package.json
├── tsconfig.json
├── vercel.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    ├── db/
    ├── middlewares/
    ├── modules/
    │   ├── auth/
    │   ├── bookings/
    │   └── events/
    ├── types/
    └── utils/
```

Each module has its own route, controller, service, repository, validation, and interface files.

## Setup

### 1. Install dependencies

```bash
bun install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

| Variable         | Required | Description                               |
| :--------------- | :------- | :---------------------------------------- |
| `PORT`           | Yes      | HTTP port for the API, for example `3000` |
| `CLIENT_URL`     | No       | Comma-separated allowed CORS origins      |
| `DATABASE_URL`   | Yes      | PostgreSQL connection URL                 |
| `JWT_SECRET`     | Yes      | Random secret of at least 32 characters   |
| `JWT_EXPIRES_IN` | No       | Token lifetime, for example `7d`          |

### 3. Create the database tables

On local startup, the server creates the tables with `CREATE TABLE IF NOT EXISTS`.

### 4. Start the server

```bash
bun run dev
```

The API listens on `PORT` from `.env`. The example file uses port `3000`.

## API

Production base: `https://the-eventhive.vercel.app/api/v1`

Local base: `http://localhost:3000/api/v1`

Protected routes read the token from `Authorization`. Both forms work:

```http
Authorization: Bearer <token>
Authorization: <token>
```

A bad or absent token returns `401`. A valid token with the wrong role returns `403`.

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
   "message": "Error Message",
   "errors": [{ "field": "field-name", "message": "Error description" }]
}
```

Business rule failures return a clear `message`. The `errors` array is optional for those responses.

### Common errors

| Status | Message                           |
| :----- | :-------------------------------- |
| `400`  | `Invalid JSON payload`            |
| `400`  | `Validation Error`                |
| `401`  | `Authentication required`         |
| `401`  | `Invalid or expired access token` |
| `403`  | `Insufficient permissions`        |
| `404`  | `Route not found`                 |
| `500`  | `Internal server error`           |

### Endpoints

| Method   | Path                   | Who               | Purpose                              |
| :------- | :--------------------- | :---------------- | :----------------------------------- |
| `POST`   | `/auth/signup`         | Public            | Create an account                    |
| `POST`   | `/auth/login`          | Public            | Log in and receive a JWT             |
| `GET`    | `/events`              | Public            | List events, optional `?search=`     |
| `GET`    | `/events/:id`          | Public            | Get one event with organizer details |
| `POST`   | `/events`              | Organizer         | Create an event                      |
| `PATCH`  | `/events/:id`          | Event owner       | Update an event                      |
| `DELETE` | `/events/:id`          | Event owner       | Delete an event                      |
| `POST`   | `/bookings`            | Signed in         | Reserve seats for an event           |
| `GET`    | `/bookings`            | Signed in         | List own reservations                |
| `PATCH`  | `/bookings/:id/cancel` | Reservation owner | Cancel a reservation                 |

### Auth

#### Sign up

Request:

```http
POST /auth/signup
Content-Type: application/json
```

```json
{
   "name": "Sarah Connor",
   "email": "sarah@eventhive.com",
   "password": "securePassword123",
   "role": "organizer"
}
```

`role` is optional and defaults to `attendee`.

Response `201`:

```json
{
   "success": true,
   "message": "User registered successfully",
   "data": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer",
      "created_at": "2026-11-15T09:00:00.000Z",
      "updated_at": "2026-11-15T09:00:00.000Z"
   }
}
```

Errors:

- `400` `Validation Error` with field-level details in the `errors` array
- `409` `Email already registered`

#### Login

Request:

```http
POST /auth/login
Content-Type: application/json
```

```json
{
   "email": "sarah@eventhive.com",
   "password": "securePassword123"
}
```

Response `200`:

```json
{
   "success": true,
   "message": "Login successful",
   "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
         "id": 1,
         "name": "Sarah Connor",
         "email": "sarah@eventhive.com",
         "role": "organizer"
      }
   }
}
```

Errors:

- `400` `Validation Error` with field-level details in the `errors` array
- `401` `Invalid email or password`

### Events

#### Create event

Request:

```http
POST /events
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
   "title": "TypeScript Advanced Architecture",
   "description": "Deep dive into enterprise TS patterns and modular design.",
   "category": "tech",
   "date": "2026-12-10T10:00:00.000Z",
   "location": "Dhaka Tech Hub",
   "total_seats": 50,
   "price": 1500.0
}
```

The organizer id comes from the access-token. `date` uses ISO 8601.

Response `201`:

```json
{
   "success": true,
   "message": "Event created successfully",
   "data": {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
   }
}
```

Errors:

- `400` `Validation Error` with field-level details in the `errors` array
- `401` `Authentication required` or `Invalid or expired access token`
- `403` `Insufficient permissions`

#### List and search events

Request:

```http
GET /events?search=react
```

The optional `search` value matches title or description without case sensitivity. Results are newest first. No matches return an empty array.

Response `200`:

```json
{
   "success": true,
   "message": "Events retrieved successfully",
   "data": [
      {
         "id": 1,
         "title": "TypeScript Advanced Architecture",
         "description": "Deep dive into enterprise TS patterns and modular design.",
         "category": "tech",
         "date": "2026-12-10T10:00:00.000Z",
         "location": "Dhaka Tech Hub",
         "total_seats": 50,
         "available_seats": 50,
         "price": "1500.00",
         "organizer_id": 1,
         "created_at": "2026-11-15T10:30:00.000Z",
         "updated_at": "2026-11-15T10:30:00.000Z"
      }
   ]
}
```

#### Get an event details

Request:

```http
GET /events/1
```

Response `200`:

```json
{
   "success": true,
   "message": "Event retrieved successfully",
   "data": {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "organizer": {
         "id": 1,
         "name": "Sarah Connor",
         "email": "sarah@eventhive.com"
      },
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
   }
}
```

Errors:

- `400` `Validation Error` with field-level details in the `errors` array
- `404` `Event not found`

#### Update event

Request:

```http
PATCH /events/1
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
   "title": "TypeScript Masterclass",
   "total_seats": 60
}
```
Updatable fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, and `price`. At least one field is required. Only supplied fields change.

- A new `total_seats` value recalculates `available_seats` from confirmed seats.
- A new price applies to future reservations only.

Response `200`:

```json
{
   "success": true,
   "message": "Event updated successfully",
   "data": {
      "id": 1,
      "title": "TypeScript Masterclass",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 60,
      "available_seats": 60,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T11:00:00.000Z"
   }
}
```

Errors:

- `400` `Validation Error` with field-level details in the `errors` array
- `400` `Total seats cannot be less than confirmed tickets sold`
- `401` `Authentication required` or `Invalid or expired access token`
- `403` `Insufficient permissions` or `Unauthorized: not the organizer`
- `404` `Event not found`

#### Delete event

Request:

```http
DELETE /events/2
Authorization: Bearer <token>
```

- An event with confirmed reservations cannot be deleted.
- Cancelled reservations are removed with the event.

Response `200`:

```json
{
   "success": true,
   "message": "Event deleted successfully",
   "data": null
}
```

Errors:

- `400` `Cannot delete an event with confirmed bookings`
- `401` `Authentication required` or `Invalid or expired access token`
- `403` `Insufficient permissions` or `Unauthorized action`
- `404` `Event not found`

### Reservations

#### Reserve seats

Request:

```http
POST /bookings
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
   "event_id": 1,
   "tickets_booked": 2
}
```

- An organizer cannot reserve seats for their own event (`403`).
- A past event cannot be reserved (`400`).
- Enough seats must be available (`400`).

Response `201`:

```json
{
   "success": true,
   "message": "Tickets booked successfully",
   "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 2,
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z",
      "updated_at": "2026-11-15T11:15:00.000Z"
   }
}
```

Errors:

- `400` `Validation Error` with field-level details in the `errors` array
- `400` `The event date has already passed`
- `400` `Not enough seats are available`
- `401` `Authentication required` or `Invalid or expired access token`
- `403` `Cannot book own event`
- `404` `Event not found`

#### List reservations

Request:

```http
GET /bookings
Authorization: Bearer <token>
```

Returns only the authenticated user's reservations, newest first.

Response `200`:

```json
{
   "success": true,
   "message": "Bookings retrieved successfully",
   "data": [
      {
         "id": 1,
         "event": {
            "id": 1,
            "title": "TypeScript Masterclass",
            "date": "2026-12-10T10:00:00.000Z",
            "location": "Dhaka Tech Hub"
         },
         "tickets_booked": 2,
         "total_price": "3000.00",
         "status": "confirmed",
         "created_at": "2026-11-15T11:15:00.000Z"
      }
   ]
}
```

Errors:

- `401` `Authentication required` or `Invalid or expired access token`

#### Cancel reservation

Request:

```http
PATCH /bookings/1/cancel
Authorization: Bearer <token>
```

- A reservation cannot be cancelled after the event starts (`400`).
- A successful cancellation sets releases booked tickets to the event.

Response `200`:

```json
{
   "success": true,
   "message": "Booking cancelled successfully",
   "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 2,
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "cancelled",
      "created_at": "2026-11-15T11:15:00.000Z",
      "updated_at": "2026-11-15T12:00:00.000Z"
   }
}
```

Errors:

- `400` `Validation Error` with field-level details in the `errors` array
- `400` `The event date has already passed`
- `401` `Authentication required` or `Invalid or expired access token`
- `403` `Unauthorized action`
- `404` `Booking not found` or `Event not found`
- `409` `Booking has already been cancelled`

## Scripts

| Command             | Purpose                     |
| :------------------ | :-------------------------- |
| `bun run dev`       | Start the API in watch mode |
| `bun run build`     | Bundle for production       |
| `bun run start`     | Run the built server        |
| `bun run typecheck` | Run TypeScript checks       |
| `bun run check`     | Run Biome checks            |
| `bun run check:fix` | Apply Biome fixes           |
| `bun run deploy`    | Build and deploy to Vercel  |
