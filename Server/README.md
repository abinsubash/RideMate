## Architecture Decisions

RideMate follows a **Layered Architecture with the Repository Pattern**, organized by resource.

This architecture separates application responsibilities into independent layers, making the backend easier to maintain, test, extend and understand.

### Why Layered Architecture?

We chose layered architecture because RideMate has multiple business domains, including authentication, users, rides, bookings, payments, penalties and commissions.

Separating responsibilities prevents controllers from becoming overloaded with business logic and database operations.

Each layer has a clear responsibility:

| Layer        | Responsibility                             |
| ------------ | ------------------------------------------ |
| Routes       | Define API endpoints and attach middleware |
| Controllers  | Handle HTTP requests and responses         |
| Services     | Implement application and business logic   |
| Repositories | Handle database queries and persistence    |
| Models       | Define MongoDB schemas using Mongoose      |
| Schemas      | Validate incoming data using Zod           |
| Types        | Define TypeScript types and contracts      |

### Why Repository Pattern?

The repository pattern separates database access from business logic.

Services communicate with repositories instead of directly querying MongoDB.

This provides several benefits:

- Centralizes database operations.
- Reduces coupling between business logic and Mongoose.
- Makes services easier to test by mocking repositories.
- Makes database query logic easier to maintain.
- Provides flexibility if persistence requirements change.

### Why Organize by Resource?

Instead of placing all controllers, services and repositories in separate global folders, we organize them by business resource.

For example:

```text
modules/
├── auth/
├── users/
├── rides/
├── bookings/
├── payments/
├── penalties/
├── commissions/
└── admin/
```

Each module contains the files responsible for its own functionality.

This keeps related code together and makes the application easier to scale as new features are added.

### Shared and Infrastructure Layers

**Shared:** Contains reusable application components such as errors, middleware, constants, utilities and common types.

**Infrastructure:** Handles external technical integrations such as MongoDB, Redis, email, maps, file storage and Socket.IO.

**Config:** Manages environment variables and application configuration.

### Request Flow

```text
Client Request
      ↓
Routes
      ↓
Middleware
      ↓
Controller
      ↓
Service
      ↓
Repository
      ↓
MongoDB
      ↓
Response
```

The controller handles HTTP concerns, the service owns business logic, and the repository handles persistence.

This separation keeps RideMate's backend modular, maintainable and testable.

## Driver applications and vehicle submissions

The driver and vehicle APIs are mounted under `/api/v1`. Licence and vehicle
applications have independently persisted drafts and review statuses. Drivers
must receive licence approval before they can create or submit vehicles.
Rejected applications and vehicles can be corrected and resubmitted. Driver
mode requires an active account, an approved unexpired licence, and at least
one approved vehicle with all required documents still usable.

### User endpoints

| Method  | Path                                           | Purpose                                                    |
| ------- | ---------------------------------------------- | ---------------------------------------------------------- |
| `POST`  | `/api/v1/drivers/application`                  | Submit a licence application (`multipart/form-data`)       |
| `POST`  | `/api/v1/drivers/me/application/draft`         | Save a licence application draft                           |
| `GET`   | `/api/v1/drivers/me`                           | Read the signed-in user's application                      |
| `POST`  | `/api/v1/drivers/me/application/resubmit`      | Correct a rejected application                             |
| `PATCH` | `/api/v1/drivers/me/availability`              | Change availability for an approved driver                 |
| `GET`   | `/api/v1/vehicle-catalog?type=BIKE\|AUTO\|CAR` | List active vehicle models                                 |
| `POST`  | `/api/v1/vehicles/drafts`                      | Create a persisted vehicle draft                           |
| `PATCH` | `/api/v1/vehicles/:id/draft`                   | Update a persisted vehicle draft                           |
| `POST`  | `/api/v1/vehicles/:id/submit`                  | Submit a vehicle draft for review                          |
| `POST`  | `/api/v1/vehicles`                             | Submit a vehicle and its documents (`multipart/form-data`) |
| `GET`   | `/api/v1/vehicles/me`                          | List the signed-in user's vehicles                         |
| `GET`   | `/api/v1/vehicles/:id`                         | Read one owned vehicle                                     |
| `PATCH` | `/api/v1/vehicles/:id`                         | Correct and resubmit a rejected vehicle                    |
| `PATCH` | `/api/v1/vehicles/:id/availability`            | Change availability for an approved owned vehicle          |
| `GET`   | `/api/v1/documents/:id`                        | Read owner-scoped document metadata                        |
| `GET`   | `/api/v1/documents/:id/content`                | Download an owner-scoped private document                  |
| `PATCH` | `/api/v1/users/me/current-role`                | Switch between passenger and eligible driver modes         |

Licence forms use `licence_number`, `licence_expiry_date` (`YYYY-MM-DD`),
`licence_categories` (a JSON array or comma-separated values), and `upi_id`;
upload the file as `licence_document`. Vehicle forms use `catalog_id`,
`colour`, `registration_number`, `seats`, `ownership_type`, and the insurance
and PUC expiry dates. Rental vehicles also require rental start/end dates.
Vehicle document fields are `rc_document`, `insurance_document`,
`puc_document`, and, for rentals, `rental_agreement_document`. Uploads accept
PDF, JPEG, or PNG files up to 5 MB each and 15 MB total per vehicle request.
Files are stored privately and are never served from a public static directory.
Draft licence numbers and UPI IDs remain encrypted at rest. Vehicle drafts and
their document references are owner-scoped.

### Admin endpoints

Admin routes require the existing authentication middleware and an `ADMIN`
role in the user's `roles` array. Provision admin accounts out of band; there
is no public role-assignment API.

| Method  | Path                                            | Purpose                                        |
| ------- | ----------------------------------------------- | ---------------------------------------------- |
| `GET`   | `/api/v1/admin/drivers/applications`            | Search/filter/paginate submitted applications  |
| `GET`   | `/api/v1/admin/drivers/applications/:id`        | Read application details                       |
| `PATCH` | `/api/v1/admin/drivers/applications/:id/review` | Approve or reject (`decision: APPROVE/REJECT`) |
| `GET`   | `/api/v1/admin/vehicles`                        | Search/filter/paginate submitted vehicles      |
| `GET`   | `/api/v1/admin/vehicles/:id`                    | Read a vehicle and its documents               |
| `PATCH` | `/api/v1/admin/vehicles/:id/review`             | Approve or reject (`decision: APPROVE/REJECT`) |
| `GET`   | `/api/v1/admin/documents/:id`                   | Read document metadata                         |
| `GET`   | `/api/v1/admin/documents/:id/content`           | Download a private document                    |
| `PATCH` | `/api/v1/admin/documents/:id/review`            | Approve or reject one document                 |
| `GET`   | `/api/v1/admin/vehicle-catalog`                 | List all catalogue entries                     |
| `POST`  | `/api/v1/admin/vehicle-catalog`                 | Add a catalogue entry                          |
| `PATCH` | `/api/v1/admin/vehicle-catalog/:id`             | Update a catalogue entry                       |
| `PATCH` | `/api/v1/admin/vehicle-catalog/:id/deactivate`  | Deactivate a catalogue entry                   |
| `GET`   | `/api/v1/admin/users`                           | Search, filter, and paginate registered users   |
| `GET`   | `/api/v1/admin/users/:userId`                   | Read account and current suspension details     |
| `GET`   | `/api/v1/admin/users/:userId/suspensions`       | Read paginated suspension history               |
| `POST`  | `/api/v1/admin/users/:userId/suspend`            | Apply a temporary suspension                    |
| `PATCH` | `/api/v1/admin/users/:userId/reactivate`        | Reactivate an account and preserve its history  |

Driver list queries accept `page`, `limit`, `search`, `status`, `fromDate`, and
`toDate`. Vehicle list queries additionally accept `vehicleType` and
`ownershipType`. Both endpoints return pagination metadata and per-status
counts. Rejection reasons are optional; when supplied, they are trimmed and
stored. Only submitted applications and vehicles appear in admin lists.

Licence, vehicle, and document review are independent transitions. A vehicle
can only be approved after its owner's licence is approved and its required
documents are approved and unexpired. A rental registration cannot be
submitted for overlapping dates. Vehicle approval leaves `is_active` false;
the owner can change availability through the vehicle availability endpoint.
Driver-mode eligibility checks the account, licence, approved vehicle, and
required current documents on the server. No ride-creation route exists in the
current server, so ride-creation eligibility enforcement must be added when
that module is introduced.

### User management and suspensions

User-management routes require an authenticated account with `ADMIN` in its
`roles` array. List search is performed in MongoDB across name, email, and
phone; filters include account status, assigned role, registration dates, and
suspension history. Results are paginated by the server, and statistics exclude
soft-deleted accounts. Admins can suspend non-admin users for 1 hour through
90 days; a reason is optional. The backend calculates the expiry time.

Suspension history is retained in a separate collection. A suspended user is
blocked by the shared authentication middleware on protected requests, and
refresh tokens are revoked. Expired suspensions are finalized when the user
next authenticates or an admin views the account; this also records the
expiration without requiring a background scheduler. Manual reactivation
records the acting admin and timestamp while retaining the original history.
No last-login field or Socket.IO authentication is currently implemented.

### Private data and deployment

Set `DRIVER_DATA_ENCRYPTION_KEY` to a base64-encoded 32-byte key before
starting the server. Generate a key with:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

Keep the key in a secret manager, back it up securely, and do not rotate or
discard it without migrating encrypted driver data. `PRIVATE_STORAGE_ROOT`
defaults to `./private-uploads`; use a private persistent volume and never
mount that path with `express.static`. The storage implementation is behind a
private-file interface so it can be replaced with managed object storage.

Before deploying the new endpoints, ensure their MongoDB indexes:

```sh
npm run indexes:driver-vehicle
```

This creates missing indexes and migrates the owned-registration index so
incomplete drafts are excluded; unrelated indexes are left untouched. The
user suspension feature adds indexes to the existing `users` collection and
the new suspension-history collection. Ensure those indexes with:

```sh
npm run indexes:user-suspension
```

The vehicle catalogue seeder is idempotent and preserves admin deactivations:

```sh
npm run seed:vehicles
```

Run the focused backend checks with `npm run typecheck`, `npm run lint`, and
`npm test`.

## Profile images

Profile images use storage separate from private driver and vehicle documents.
`PROFILE_IMAGE_STORAGE_ROOT` defaults to `./profile-images`; do not place this
directory inside the private-document store or expose it with `express.static`.
Images are served only through the dedicated profile-image endpoint.

| Method   | Path                                | Purpose                                                        |
| -------- | ----------------------------------- | -------------------------------------------------------------- |
| `POST`   | `/api/v1/users/me/profile-image`    | Authenticated upload (`profile_image`, JPG or PNG, up to 5 MB) |
| `DELETE` | `/api/v1/users/me/profile-image`    | Remove the signed-in user's image                              |
| `GET`    | `/api/v1/users/profile-images/:key` | Serve an uploaded public profile image                         |

Uploaded file bytes are checked against the declared image type before being
stored. Storage keys are generated by the server; clients cannot choose storage
paths. A replacement is saved and linked before the previous uploaded image is
removed.

## Admin provisioning

Admin accounts are created out of band; there is no public API for assigning
the `ADMIN` role. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and
`ADMIN_TERMS_ACCEPTED_AT` in a trusted secret manager or an untracked local
`Server/.env` file, then run this from `Server`:

```sh
npm run seed:admin
```

Before provisioning, verify that the intended admin controls the email
mailbox and has genuinely accepted the applicable terms. Set
`ADMIN_TERMS_ACCEPTED_AT` to the actual acceptance timestamp, preferably in
ISO 8601 format with a timezone; do not use the provisioning time or invent a
timestamp. This required value is validated as a date and stored as
`terms_accepted_at`. The script marks the provisioned email as verified so
the account can use the existing login flow.

The script validates the credentials and creates an account only if that email
does not already exist. It uses the existing bcrypt password service and
never prints the password or its hash. Keep credentials out of source control
and `.env.example`.

If the email already belongs to an account, the script stops without changing
its password or roles. First verify the account owner's identity, mailbox, and
authorization through your normal administrative process. Then, using a
restricted and audited MongoDB administrator connection, promote only that
verified account by adding the role (without replacing its password or other roles):

```javascript
db.users.updateOne(
  { email: '<verified-account-email>' },
  { $addToSet: { roles: 'ADMIN' } },
);
```

Confirm the update matched exactly one account and verify its `roles` array.
If the account does not yet have a password, use the normal password-reset
flow; do not set or copy a password through this role-promotion operation.
