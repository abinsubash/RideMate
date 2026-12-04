## Architecture Decisions

RideMate follows a **Layered Architecture with the Repository Pattern**, organized by resource.

This architecture separates application responsibilities into independent layers, making the backend easier to maintain, test, extend and understand.

### Why Layered Architecture?

We chose layered architecture because RideMate has multiple business domains, including authentication, users, rides, bookings, payments, penalties and commissions.

Separating responsibilities prevents controllers from becoming overloaded with business logic and database operations.

Each layer has a clear responsibility:

| Layer | Responsibility |
|---|---|
| Routes | Define API endpoints and attach middleware |
| Controllers | Handle HTTP requests and responses |
| Services | Implement application and business logic |
| Repositories | Handle database queries and persistence |
| Models | Define MongoDB schemas using Mongoose |
| Schemas | Validate incoming data using Zod |
| Types | Define TypeScript types and contracts |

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