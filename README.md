# Envoy — Event Invitation Manager

A React + TypeScript event-invitation manager: sign up, log in, send and
receive event invitations, respond to them, and see everything on a
calendar. The frontend is fully functional today against a **mock backend**
that lives entirely in the browser (`localStorage`), so you can run and
demo the app with zero server setup. This document describes that mock
contract in detail so a **Go + Fiber + GORM + Postgres** backend can be
built as a drop-in replacement later.

## Quick start

```bash
npm install
npm run dev
```

Sign in with any of the seeded demo accounts (password for all: `password123`):

- alice@example.com
- ben@example.com
- priya@example.com

Or register a new account from `/register`. Data is stored in your
browser's `localStorage` under the key `em_mock_database_v1` and is seeded
on first load; clear that key (or your browser storage) to reset the demo
data.

## Tech stack

- React 19 + TypeScript, Vite
- React Router v6 (client-side routing, `ProtectedRoute` guard)
- Tailwind CSS v4 (CSS-first theme, design tokens in `src/index.css`)
- `date-fns` for calendar math, `uuid` for id generation

## Project structure

```
src/
  api/            # Mock "backend" — swap this layer for real HTTP calls
    interfaces.ts     # IAuthService / IUserService / IInvitationService contracts
    authService.ts    # Mock implementation backed by mockDb + dummy JWT
    userService.ts
    invitationService.ts
    mockDb.ts          # localStorage-backed fake database + seed data
    network.ts          # simulated latency + ApiRequestError shape
  components/
    common/         # Button, Input, TextArea, Card, Modal, Avatar, StatusSeal, Tabs, Alert, Spinner
    layout/         # AuthLayout, AppShell (sidebar/header), ProtectedRoute
    auth/           # LoginForm, RegisterForm
    calendar/       # EventCalendar (month grid with event dots)
    dashboard/      # InvitationCard, InvitationList, SendInvitationModal, DashboardStats
  contexts/         # AuthContext (session state)
  hooks/            # useAuth, useInvitations
  pages/            # LoginPage, RegisterPage, DashboardPage, ProfilePage
  routes/           # AppRouter
  types/            # Shared domain types (User, Invitation, Auth payloads)
  utils/            # jwt (encode/decode), storage, validators, date, color
```

### Why it's structured this way

- **Dependency Inversion**: `src/api/interfaces.ts` defines `IAuthService`,
  `IUserService`, and `IInvitationService`. Every component/hook talks to
  those interfaces (via the exported singletons), never to `mockDb`
  directly. To connect a real backend, write `httpAuthService.ts` /
  `httpUserService.ts` / `httpInvitationService.ts` implementing the same
  interfaces and swap the export in each `*Service.ts` file — no other file
  needs to change.
- **Single Responsibility**: each service owns one concern (auth, profile,
  invitations); UI components never touch `localStorage` or fetch directly.
- **DRY**: validation lives once in `utils/validators.ts`, date formatting
  once in `utils/date.ts`, styling primitives once in `components/common/`.

## API contract (for the Go/Fiber/GORM/Postgres backend)

The mock services simulate the following REST API. Build the real backend
to match these request/response shapes and the frontend will work against
it with no changes beyond pointing `fetch`/`axios` at the real base URL.

Base URL suggestion: `/api/v1`

### Auth

#### `POST /api/v1/auth/register`

Request:
```json
{ "name": "Jordan Lee", "email": "jordan@example.com", "password": "secret123" }
```

Response `201`:
```json
{
  "token": "<jwt access token>",
  "refreshToken": "<jwt refresh token>",
  "expiresAt": "2026-08-02T12:00:00Z",
  "user": {
    "id": "uuid",
    "name": "Jordan Lee",
    "email": "jordan@example.com",
    "avatarColor": "#3F6B52",
    "bio": null,
    "location": null,
    "createdAt": "2026-08-02T11:00:00Z"
  }
}
```

Errors: `422` validation (name/email/password), `409` email already registered.

#### `POST /api/v1/auth/login`

Request: `{ "email": "...", "password": "..." }`
Response: same shape as register.
Errors: `401` invalid credentials, `422` malformed request.

#### `POST /api/v1/auth/logout`

Auth: `Authorization: Bearer <token>`. Invalidates/blacklists the refresh
token server-side. Response `204`.

#### `GET /api/v1/auth/session`

Auth required. Returns the current `User` (same shape as above, without
token fields) if the access token is valid; `401` otherwise. Used on app
load to restore a session from a stored token.

### Users

#### `GET /api/v1/users/:id`

Auth required. Returns a `User`.

#### `PATCH /api/v1/users/:id`

Auth required (must be the same user). Request body — any subset of:
```json
{ "name": "New Name", "bio": "...", "location": "..." }
```
Response: the updated `User`. `422` if `name` is present but empty.

### Invitations

#### `GET /api/v1/invitations`

Auth required. Returns every invitation where the current user is either
sender or receiver, newest first:
```json
[
  {
    "id": "uuid",
    "eventTitle": "Rooftop Game Night",
    "message": "Bringing snacks...",
    "eventDate": "2026-08-10T19:00:00Z",
    "location": "Rooftop",
    "status": "pending",
    "senderId": "uuid",
    "senderName": "Alice Carter",
    "receiverId": "uuid",
    "receiverName": "Ben Osei",
    "createdAt": "2026-08-01T10:00:00Z",
    "respondedAt": null
  }
]
```

The frontend derives the "Sent" and "Received" tabs client-side by
comparing `senderId`/`receiverId` to the logged-in user's id, so a single
list endpoint is enough — no separate direction-specific endpoint is
required (though `?direction=sent|received` could be added later once the
dataset grows and server-side filtering becomes worthwhile).

#### `POST /api/v1/invitations`

Auth required (sender = current user). Request:
```json
{
  "receiverEmail": "ben@example.com",
  "eventTitle": "Rooftop Game Night",
  "message": "Bringing snacks and the good board games",
  "eventDate": "2026-08-10T19:00:00Z",
  "location": "Rooftop"
}
```
Response `201`: the created `Invitation` (status starts as `"pending"`).
Errors: `404` if no user exists with `receiverEmail`, `422` if the sender
invites themselves or a required field is missing.

#### `PATCH /api/v1/invitations/:id/respond`

Auth required (must be the receiver). Request:
```json
{ "status": "accepted" }
```
`status` is `"accepted"` or `"declined"`. Response: the updated
`Invitation` with `respondedAt` set. `404` if not found, `403` if the
caller is not the receiver.

### Status codes used throughout

| Code | Meaning                                  |
|------|-------------------------------------------|
| 200  | Success                                    |
| 201  | Resource created                           |
| 204  | Success, no body (logout)                  |
| 401  | Missing/invalid/expired token, bad login   |
| 403  | Authenticated but not authorized           |
| 404  | Resource not found                         |
| 409  | Conflict (duplicate email)                 |
| 422  | Validation error                           |

## Suggested Go backend shape

```
cmd/api/main.go            # Fiber app bootstrap
internal/
  config/                  # env config (DB DSN, JWT secret, TTLs)
  db/                      # GORM connection + migrations
  models/                  # User, Invitation gorm.Model structs
  auth/                    # JWT sign/verify, bcrypt password hashing, middleware
  handlers/                # auth_handler.go, user_handler.go, invitation_handler.go
  routes/                  # route registration matching the paths above
```

Suggested GORM models mirror `src/types/index.ts` closely:

```go
type User struct {
    ID           string `gorm:"primaryKey"`
    Name         string
    Email        string `gorm:"uniqueIndex"`
    PasswordHash string
    AvatarColor  string
    Bio          *string
    Location     *string
    CreatedAt    time.Time
}

type Invitation struct {
    ID          string `gorm:"primaryKey"`
    EventTitle  string
    Message     string
    EventDate   time.Time
    Location    *string
    Status      string // pending | accepted | declined
    SenderID    string
    ReceiverID  string
    CreatedAt   time.Time
    RespondedAt *time.Time
}
```

Use real JWTs (HS256 or RS256) signed with a server-side secret — the
frontend's `utils/jwt.ts` only produces a JWT-*shaped* token for the mock
and does not perform real signature verification; that responsibility
moves entirely to the Go backend once it's wired up. The frontend already
sends/expects a Bearer token and treats it as opaque, so no frontend
changes are needed there.

## Swapping the mock for the real API

1. Add an HTTP client (fetch wrapper or axios instance) with the base URL
   and `Authorization: Bearer <token>` header attached from `tokenStorage`.
2. Create `httpAuthService.ts`, `httpUserService.ts`,
   `httpInvitationService.ts` implementing `IAuthService`, `IUserService`,
   `IInvitationService` from `src/api/interfaces.ts`.
3. In `authService.ts`, `userService.ts`, and `invitationService.ts`,
   change the exported singleton to the new HTTP-backed class instead of
   the `Mock*Service`.
4. Remove `mockDb.ts` and `network.ts` once nothing references them.

No changes are required in hooks, contexts, components, or pages.
