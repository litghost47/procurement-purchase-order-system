# Procurement and Purchase Order Management System

A web application for the procure-to-order workflow: maintain suppliers and products, raise purchase requisitions, record and compare quotations, and create and track purchase orders.

- **Frontend:** Angular 20, Bootstrap 5, TypeScript
- **Backend:** Spring Boot 3.5, Spring Data JPA, Java 17
- **Database:** MySQL 8 (InnoDB)

**Group 7:** Lalit Reddy Manjunath (1BF25AI068), Nakkul D (1BF25AI088), Arjun P (1BF25AI101)

The project report is in `docs/Procurement_Project_Report_Group7.pdf`.

```
backend/    Spring Boot REST API (controller, service, repository, entity, dto, exception)
frontend/   Angular application (core services, shared components, pages)
database/   schema.sql and sample-data.sql
postman/    Postman collection
docs/       ER diagram and project report
```

## Run it

You need JDK 17 or later, Maven 3.9 or later (or an IDE that includes it), Node.js 20.19+ or 22.12+, and MySQL 8.0.16 or later.

### 1. Create the database

In MySQL Workbench, open and run `database/schema.sql`, then `database/sample-data.sql`. Or from the project folder:

```
mysql -u root -p -e "source database/schema.sql"
mysql -u root -p -e "source database/sample-data.sql"
```

`schema.sql` drops and recreates the tables, so running it again erases the data.

### 2. Start the API

In `backend/`, copy `application-local.properties.example` to `application-local.properties` and enter your MySQL password. Git ignores that file. Then:

```
cd backend
mvn spring-boot:run
```

Open http://localhost:8080/api/dashboard to check that it returns JSON. When running from an IDE, set the working directory to `backend`, or set the `DB_USERNAME` and `DB_PASSWORD` environment variables instead.

### 3. Start the frontend

In a second terminal:

```
cd frontend
npm install
npm start
```

In Windows PowerShell, use `npm.cmd install` and `npm.cmd start` if `npm` is blocked by the script execution policy.

Open http://localhost:4200.

## API summary

Base URL: `http://localhost:8080/api`

| Resource | GET list | GET by id | POST | PUT | PUT status | DELETE |
|---|---|---|---|---|---|---|
| `/suppliers` | `search`, `status` | `/{id}` | yes | `/{id}` | in PUT | unused suppliers |
| `/products` | `search`, `active` | `/{id}` | yes | `/{id}` | in PUT | unused products |
| `/requisitions` | `search`, `status` | `/{id}` | yes | `/{id}`, draft only | `/{id}/status` | draft only |
| `/quotations` | `search`, `status`, `requisitionId` | `/{id}` | yes | `/{id}`, while awaiting review | `/{id}/status` | while awaiting review |
| `/purchase-orders` | `search`, `status`, `requisitionId` | `/{id}` | yes | `/{id}`, only the delivery date after issue | `/{id}/status` | draft only |
| `/dashboard` | summary | | | | | |

Status codes: 200 OK, 201 Created, 204 No Content (deleted), 400 invalid input, 404 not found, 409 duplicate or business rule conflict.

Every error has the same JSON shape:

```json
{
  "timestamp": "2026-12-20T10:15:30",
  "status": 409,
  "error": "Conflict",
  "message": "Supplier code SUP-001 is already in use",
  "path": "/api/suppliers",
  "fieldErrors": { "supplierCode": "Supplier code SUP-001 is already in use" }
}
```

## Business rules

- **Requisition:** Draft, Submitted, Approved or Rejected, Ordered, Closed. A submitted or rejected one can go back to Draft. Ordered is set by the system when an order is created. It cannot be closed while it has a draft or open order.
- **Quotation:** recorded only for an approved requisition and an active supplier. Accepting one rejects the others awaiting review. An expired quotation cannot be accepted.
- **Purchase order:** Draft, Issued, Partly received, Received, or Cancelled. Total ordered units cannot exceed the requisition quantity. If the last order is cancelled or deleted, the requisition returns to Approved.
- **Deletion:** suppliers and products that are in use cannot be deleted; make them inactive instead.

Approval is a business status. The project has no login or security module, as the scope states.

## Design decisions

- One requisition covers one product, as the specification allows, to stay within five entities.
- Fields added to the suggested design: `product_id`, `quantity` and `estimated_price` on the requisition; `quantity` and an optional `quotation_id` on the purchase order.

## Test with Postman

Import `postman/Procurement_API.postman_collection.json` and run the whole collection in order with the API running. It creates its own records and can be run more than once.
