# Distribution Channel Management System

## Complete Project Structure & Architecture Documentation

**Version:** 1.0  
**Date:** November 2024  
**Project Type:** Full-Stack Web Application

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Project Structure](#project-structure)
4. [Backend Architecture](#backend-architecture)
5. [Frontend Architecture](#frontend-architecture)
6. [Data Flow Examples](#data-flow-examples)
7. [Component Relationships](#component-relationships)
8. [API Endpoints](#api-endpoints)
9. [Database Schema](#database-schema)
10. [Security & Authentication](#security--authentication)
11. [Deployment Considerations](#deployment-considerations)
12. [Key Design Patterns](#key-design-patterns)
13. [Error Handling](#error-handling)
14. [Testing Considerations](#testing-considerations)
15. [Future Enhancements](#future-enhancements)

---

## 1. Project Overview

### 1.1 Purpose

The Distribution Channel Management System is a comprehensive e-commerce platform designed for managing product distribution, order processing, inventory management, and financial reporting. It supports multi-role access (Admin and Customer) with a complete order lifecycle management system.

### 1.2 Key Features

- **User Management**: Registration, approval workflow, authentication
- **Product Management**: CRUD operations with image uploads
- **Inventory Management**: Stock-in, stock-out, FIFO cost calculation
- **Order Management**: Multi-stage approval workflow (Admin → Customer → Shipping → Delivery)
- **Payment Processing**: Razorpay integration for online payments, COD support
- **Financial Reporting**: Revenue, COGS, Gross Profit, Operating Expenses, Net Profit
- **Notifications**: In-app and email notifications
- **Invoice Generation**: PDF invoice creation on delivery

### 1.3 Architecture Pattern

The project follows a **Layered Architecture** pattern with clear separation of concerns:

- **Presentation Layer**: React frontend
- **Application Layer**: Express.js backend with controllers
- **Business Logic Layer**: Services
- **Data Access Layer**: Repositories
- **Database Layer**: MySQL with Knex.js ORM

---

## 2. Technology Stack

### 2.1 Frontend Technologies

- **Framework**: React 18.3.1
- **Language**: TypeScript 5.6.3
- **Routing**: React Router DOM 6.26.2
- **Build Tool**: Vite 5.4.8 (npm create vite@latest my-react-app -- --template react) (faster than Create React App due to modern architecture)
- **Styling**: Tailwind CSS 4.1.14
- **State Management**: React Context API
- **HTTP Client**: Fetch API (native)

### 2.2 Backend Technologies

- **Framework**: Express.js 4.19.2
- **Language**: TypeScript 5.6.3
- **Database**: MySQL 3.10.1 (via mysql2)
- **ORM**: Knex.js 3.1.0
- **Authentication**: JWT (jsonwebtoken 9.0.2)
- **Password Hashing**: bcrypt 5.1.1
- **Validation**: Zod 3.23.8
- **File Upload**: Multer 1.4.5
- **Email**: Nodemailer 7.0.10
- **PDF Generation**: PDFKit 0.15.0
- **Caching**: Redis (ioredis 5.4.1)
- **Payment**: Razorpay API integration

### 2.3 Development Tools

- **Runtime**: Node.js
- **Package Manager**: npm
- **Type Checking**: TypeScript
- **Code Execution**: tsx (for development)

---

## 3. Project Structure

### 3.1 Root Directory Structure

```
distribution_channel/
├── backend/                    # Express.js Backend Application
│   ├── src/                    # Source code
│   ├── migrations/             # Database migrations
│   ├── seeds/                  # Database seed files
│   ├── public/                 # Static files (uploads, invoices)
│   ├── knexfile.cjs           # Knex configuration
│   ├── package.json            # Backend dependencies
│   └── tsconfig.json          # TypeScript configuration
│
├── frontend/                   # React Frontend Application
│   ├── src/                    # Source code
│   ├── public/                 # Public assets
│   ├── package.json            # Frontend dependencies
│   ├── vite.config.ts         # Vite configuration
│   └── tsconfig.json          # TypeScript configuration
│
├── public/                     # Shared static files
├── docker-compose.yml         # Docker configuration (if applicable)
└── package.json               # Root workspace configuration
```

### 3.2 Backend Source Structure (`backend/src/`)

```
src/
├── server.ts                  # Application entry point
├── app.ts                     # Express app configuration
├── config.ts                  # Environment configuration
├── db.ts                      # Database connection singleton
│
├── routes/                     # API route definitions
│   ├── authRoutes.ts
│   ├── productRoutes.ts
│   ├── ordersRoutes.ts
│   ├── inventoryRoutes.ts
│   ├── notificationsRoutes.ts
│   ├── paymentsRoutes.ts
│   └── reportsRoutes.ts
│
├── controllers/                # Request handlers
│   ├── authController.ts
│   ├── productsController.ts
│   ├── ordersController.ts
│   ├── inventoryController.ts
│   ├── notificationsController.ts
│   ├── paymentsController.ts
│   └── reportsController.ts
│
├── services/                   # Business logic layer
│   ├── ordersService.ts
│   ├── productsService.ts
│   └── inventoryService.ts
│
├── repositories/               # Data access layer
│   ├── usersRepo.ts
│   ├── productsRepo.ts
│   ├── ordersRepo.ts
│   ├── inventoryRepo.ts
│   ├── notificationsRepo.ts
│   └── expensesRepo.ts
│
├── middleware/                 # Express middleware
│   ├── auth.ts                 # Authentication & authorization
│   └── upload.ts               # File upload handling
│
├── utils/                      # Utility functions
│   ├── jwt.ts                  # JWT token management
│   ├── emailService.ts         # Email sending
│   ├── otpService.ts           # OTP generation
│   └── redis.ts                # Redis connection
│
└── types/                      # TypeScript type definitions
    └── pdfkit.d.ts
```

### 3.3 Frontend Source Structure (`frontend/src/`)

```
src/
├── main.tsx                   # React entry point
├── App.tsx                    # Main app component & routing
├── index.css                  # Global styles
│
├── pages/                     # Page components
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── ForgotPasswordPage.tsx
│   ├── ProductsPage.tsx
│   ├── CartPage.tsx
│   ├── CustomerDashboard.tsx
│   ├── AdminDashboard.tsx
│   ├── AdminOrders.tsx
│   ├── ProductManagement.tsx
│   ├── InventoryManagement.tsx
│   ├── UserManagement.tsx
│   └── FinancialReports.tsx
│
├── components/                 # Reusable components
│   ├── Navbar.tsx
│   ├── ProductCard.tsx
│   └── ProtectedRoute.tsx
│
├── contexts/                   # React Context providers
│   ├── AuthContext.tsx
│   └── CartContext.tsx
│
└── utils/                      # Utility functions
    ├── errorHandler.ts
    └── api.ts
```

---

## 4. Backend Architecture

### 4.1 Entry Point: `server.ts`

**Purpose**: Starts the HTTP server and initializes the Express application.

**Code Structure**:

```typescript
import { createServer } from "http";
import { createApp } from "./app";
import { config } from "./config";

const app = createApp();
const server = createServer(app);

server.listen(config.port, () => {
  console.log(`Server listening on http://localhost:${config.port}`);
});
```

**Flow**:

1. Creates Express app via `createApp()`
2. Wraps app in HTTP server
3. Listens on configured port (default: 4000)

### 4.2 Application Configuration: `app.ts`

**Purpose**: Configures Express middleware, routes, and error handling.

**Key Responsibilities**:

- CORS configuration
- JSON body parsing
- Cookie parsing
- Static file serving
- Route mounting
- Global error handling

**Route Mounting**:

```typescript
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/payments", paymentsRoutes);
```

### 4.3 Configuration: `config.ts`

**Purpose**: Centralizes environment variable management.

**Configuration Sections**:

- **Server**: Port, environment
- **JWT**: Secret key
- **Cookies**: Name, security settings
- **Database**: MySQL connection details
- **Redis**: Cache connection
- **URLs**: Application and client URLs
- **Uploads**: File upload directory

### 4.4 Routes Layer

**Purpose**: Define API endpoints and map them to controller functions.

**Pattern**: Each route file:

1. Imports controller functions
2. Imports middleware (auth, admin)
3. Creates Express Router
4. Defines routes with HTTP methods
5. Applies middleware
6. Maps to controller functions

**Example: `ordersRoutes.ts`**

```typescript
// Customer routes
ordersRoutes.post("/", requireAuth, create);
ordersRoutes.get("/my", requireAuth, listMine);
ordersRoutes.post("/:id/customer-confirm", requireAuth, customerConfirm);

// Admin routes
ordersRoutes.get("/pending", requireAuth, requireAdmin, listPending);
ordersRoutes.post("/:id/approve", requireAuth, requireAdmin, approve);
ordersRoutes.post("/:id/ship", requireAuth, requireAdmin, ship);
```

**Route Categories**:

- **Public Routes**: No authentication
- **Authenticated Routes**: Require login (`requireAuth`)
- **Admin Routes**: Require admin role (`requireAuth` + `requireAdmin`)

### 4.5 Controllers Layer

**Purpose**: Handle HTTP requests, validate input, call services, return responses.

**Responsibilities**:

1. **Input Validation**: Using Zod schemas
2. **Authentication Check**: Extract user from request
3. **Service Calls**: Invoke business logic
4. **Error Handling**: Catch and format errors
5. **Response Formatting**: Return JSON responses

**Controller Pattern**:

```typescript
export async function create(req: Request, res: Response) {
  // 1. Validate input
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed" });
  }

  // 2. Check authentication
  const user = (req as any).user;
  if (!user) return res.status(401).json({ error: "Unauthenticated" });

  // 3. Call service
  const result = await serviceFunction(parsed.data, user);

  // 4. Return response
  return res.status(201).json(result);
}
```

**Controller Files**:

1. **authController.ts** (281 lines)

   - User registration, login, logout
   - User approval/rejection
   - Password reset (OTP-based)
   - User listing

2. **productsController.ts** (165 lines)

   - Product CRUD operations
   - Image upload handling
   - Cache invalidation

3. **ordersController.ts** (474 lines)

   - Order creation
   - Multi-stage approval workflow
   - Shipping and delivery
   - Invoice generation (PDF)
   - Financial summary

4. **inventoryController.ts** (58 lines)

   - Stock-in operations
   - Stock-out operations
   - Available quantity queries

5. **notificationsController.ts** (10 lines)

   - List user notifications

6. **paymentsController.ts** (38 lines)

   - Razorpay key retrieval
   - Razorpay order creation

7. **reportsController.ts** (51 lines)
   - Financial profit summary
   - Revenue, COGS, profit calculations

### 4.6 Services Layer

**Purpose**: Contains business logic and orchestrates multiple repositories.

**Key Services**:

1. **ordersService.ts**

   - Order creation with items
   - Admin approval (doesn't consume inventory)
   - Customer approval (consumes inventory via FIFO)
   - Order rejection
   - Shipping updates
   - Delivery and invoicing

2. **productsService.ts**

   - Product caching with Redis
   - Cache invalidation on updates
   - TTL: 60 seconds

3. **inventoryService.ts**
   - FIFO cost calculation
   - Stock-in/out operations
   - Available quantity calculation

**Service Pattern**:

```typescript
export async function businessFunction(input: InputType) {
  // 1. Validate business rules
  // 2. Call repositories
  // 3. Perform calculations
  // 4. Update cache if needed
  // 5. Return result
}
```

### 4.7 Repositories Layer

**Purpose**: Database access abstraction using Knex.js.

**Responsibilities**:

- Execute SQL queries
- Map database rows to TypeScript types
- Handle database errors

**Repository Pattern**:

```typescript
export async function getEntityById(id: number): Promise<EntityType> {
  const db = getDbConnection();
  const row = await db("table_name").where({ id }).first();
  return row as EntityType;
}
```

**Repository Files**:

1. **usersRepo.ts**: User CRUD, authentication queries
2. **productsRepo.ts**: Product queries with calculated `current_count`
3. **ordersRepo.ts**: Order and order_items queries
4. **inventoryRepo.ts**: Inventory transaction queries
5. **notificationsRepo.ts**: Notification storage
6. **expensesRepo.ts**: Operating expense queries

### 4.8 Middleware

**Purpose**: Process requests before they reach controllers.

**Middleware Files**:

1. **auth.ts**

   - `requireAuth`: Validates JWT token from cookie
   - `requireAdmin`: Checks user role is 'admin'
   - Attaches user object to request

2. **upload.ts**
   - Multer configuration for file uploads
   - Handles product image uploads
   - Saves files to `public/uploads/`

### 4.9 Utilities

**Purpose**: Shared helper functions.

**Utility Files**:

1. **jwt.ts**: JWT token generation and verification
2. **emailService.ts**: Email sending via Nodemailer
3. **otpService.ts**: OTP generation for password reset
4. **redis.ts**: Redis connection for caching

### 4.10 Database Connection: `db.ts`

**Purpose**: Singleton database connection using Knex.js.

**Features**:

- Connection pooling (min: 0, max: 10)
- MySQL2 driver
- Reuses connection instance

---

## 5. Frontend Architecture

### 5.1 Entry Point: `main.tsx`

**Purpose**: Renders React app to DOM.

```typescript
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

### 5.2 Main App: `App.tsx`

**Purpose**: Application root with routing and context providers.

**Structure**:

```typescript
<AuthProvider>
  <CartProvider>
    <Router>
      <Navbar />
      <Routes>{/* Route definitions */}</Routes>
    </Router>
  </CartProvider>
</AuthProvider>
```

**Route Protection**:

- Public routes: `/login`, `/register`
- Protected routes: `/products`, `/cart`
- Role-based routes: `/admin/*`, `/customer/*`

### 5.3 Pages

**Purpose**: Full-page components representing different views.

**Page Components**:

1. **Authentication Pages**:

   - `LoginPage.tsx`: User login
   - `RegisterPage.tsx`: User registration
   - `ForgotPasswordPage.tsx`: Password reset flow

2. **Customer Pages**:

   - `ProductsPage.tsx`: Product catalog with search/filter
   - `CartPage.tsx`: Shopping cart and checkout
   - `CustomerDashboard.tsx`: Orders, notifications, financial summary

3. **Admin Pages**:
   - `AdminDashboard.tsx`: Overview dashboard
   - `AdminOrders.tsx`: Order management
   - `ProductManagement.tsx`: Product CRUD
   - `InventoryManagement.tsx`: Stock management
   - `UserManagement.tsx`: User approval
   - `FinancialReports.tsx`: Financial metrics

### 5.4 Components

**Purpose**: Reusable UI components.

**Components**:

1. **Navbar.tsx**: Navigation bar with role-based menu
2. **ProductCard.tsx**: Product display card (if used)
3. **ProtectedRoute.tsx**: Route protection wrapper

### 5.5 Contexts

**Purpose**: Global state management using React Context API.

**Contexts**:

1. **AuthContext.tsx**

   - User authentication state
   - Login/logout functions
   - User information
   - Auto-check on mount

2. **CartContext.tsx**
   - Shopping cart state
   - Add/remove/update cart items
   - Calculate totals
   - Persist to localStorage

### 5.6 Utilities

**Purpose**: Frontend helper functions.

**Utilities**:

1. **errorHandler.ts**

   - `extractErrorMessage`: Extracts user-friendly error messages
   - `handleApiError`: Handles API response errors
   - `parseResponseJson`: Safely parses JSON responses

2. **api.ts**: API helper functions (if exists)

---

## 6. Data Flow Examples

### 6.1 Order Creation Flow

**Frontend → Backend Flow**:

```
1. User clicks "Checkout" in CartPage.tsx
   ↓
2. handleCheckout() function executes
   ↓
3. Validates user authentication
   ↓
4. Prepares order data (items, payment_mode, address)
   ↓
5. Sends POST request to /api/orders
   ↓
6. Backend: ordersRoutes.ts receives request
   ↓
7. requireAuth middleware validates JWT
   ↓
8. ordersController.create() handles request
   ↓
9. Validates input with Zod schema
   ↓
10. Calls ordersService.createOrder()
    ↓
11. Service calls:
    - ordersRepo.insertOrder() → Creates order record
    - ordersRepo.insertOrderItems() → Creates order items
    ↓
12. Returns order_id to controller
    ↓
13. Controller returns JSON: { order_id, message }
    ↓
14. Frontend receives response
    ↓
15. Shows success message, clears cart
```

### 6.2 Order Approval Flow

**Multi-Stage Workflow**:

```
Stage 1: Admin Approval
├── Admin views pending orders in AdminOrders.tsx
├── Clicks "Approve" button
├── POST /api/orders/:id/approve
├── ordersController.approve()
├── Sets approval_status = "admin_approved"
├── Sends notification to customer
└── Customer receives email + in-app notification

Stage 2: Customer Confirmation
├── Customer views order in CustomerDashboard.tsx
├── For ONLINE: Must pay first (Razorpay)
├── For COD: Direct confirmation
├── Clicks "Confirm Purchase"
├── POST /api/orders/:id/customer-confirm
├── ordersController.customerConfirm()
├── Calls ordersService.customerApproveOrderAndConsumeInventory()
├── Computes COGS using FIFO
├── Records stock-out transactions
├── Sets approval_status = "approved", status = "approved"
└── Sends confirmation notification

Stage 3: Shipping
├── Admin adds shipping details
├── POST /api/orders/:id/ship
├── Sets delivery_guy_name, expected_delivery_date
├── Sets status = "shipped"
└── Customer sees shipping info in dashboard

Stage 4: Delivery
├── Admin marks as delivered
├── POST /api/orders/:id/deliver
├── Generates invoice number (INV-YYYYMMDD-name-HHMMSS)
├── Creates PDF invoice
├── Sets status = "delivered"
├── Saves invoice to /public/invoices/
└── Customer can download invoice
```

### 6.3 Product Listing with Caching

```
1. Frontend: ProductsPage.tsx loads
   ↓
2. Calls GET /api/products
   ↓
3. Backend: productRoutes.ts → productsController.list()
   ↓
4. Controller calls productsService.getCachedProducts()
   ↓
5. Service checks Redis cache
   ├── If cached: Returns cached data
   └── If not cached:
       ├── Calls productsRepo.listProducts()
       ├── Calculates current_count from inventory_transaction
       ├── Stores in Redis (TTL: 60s)
       └── Returns data
   ↓
6. Frontend receives products array
   ↓
7. Renders product cards
```

### 6.4 Inventory Stock-In Flow

```
1. Admin adds stock in InventoryManagement.tsx
   ↓
2. POST /api/inventory/stock-in
   ↓
3. inventoryController.stockIn()
   ↓
4. Validates: product_id, quantity, cost_price
   ↓
5. Calls inventoryService.addStock()
   ↓
6. Service calls inventoryRepo.insertStockIn()
   ↓
7. Creates inventory_transaction record (positive quantity)
   ↓
8. Invalidates products cache
   ↓
9. Returns transaction_id
   ↓
10. Frontend refreshes product availability
```

---

## 7. Component Relationships

### 7.1 Backend Dependency Graph

```
Routes
  ↓
Controllers
  ↓
Services
  ↓
Repositories
  ↓
Database (via db.ts)

Middleware (used by Routes)
  ↓
Utils (jwt.ts)

Services
  ↓
Utils (redis.ts for caching)
```

### 7.2 Frontend Dependency Graph

```
App.tsx
  ↓
Pages
  ├── Components
  ├── Contexts (AuthContext, CartContext)
  └── Utils (errorHandler)
      ↓
  API Calls → Backend
```

### 7.3 Cross-Layer Dependencies

**Backend**:

- Routes depend on Controllers and Middleware
- Controllers depend on Services and Repositories
- Services depend on Repositories and Utils
- Repositories depend on db.ts
- Middleware depends on Utils (jwt.ts)

**Frontend**:

- Pages depend on Components, Contexts, Utils
- Components depend on Contexts
- Contexts make API calls to Backend
- Utils handle API responses

---

## 8. API Endpoints

### 8.1 Authentication Endpoints (`/api/auth`)

| Method | Endpoint                  | Auth   | Description       |
| ------ | ------------------------- | ------ | ----------------- |
| POST   | `/register`               | Public | Register new user |
| POST   | `/login`                  | Public | User login        |
| POST   | `/logout`                 | Public | User logout       |
| GET    | `/me`                     | Auth   | Get current user  |
| GET    | `/users`                  | Admin  | List all users    |
| POST   | `/:id/approve`            | Admin  | Approve user      |
| POST   | `/:id/reject`             | Admin  | Reject user       |
| POST   | `/request-password-reset` | Public | Request OTP       |
| POST   | `/verify-otp`             | Public | Verify OTP        |
| POST   | `/reset-password`         | Public | Reset password    |

### 8.2 Product Endpoints (`/api/products`)

| Method | Endpoint | Auth   | Description       |
| ------ | -------- | ------ | ----------------- |
| GET    | `/`      | Public | List all products |
| GET    | `/:id`   | Public | Get product by ID |
| POST   | `/`      | Admin  | Create product    |
| PUT    | `/:id`   | Admin  | Update product    |
| DELETE | `/:id`   | Admin  | Delete product    |

### 8.3 Order Endpoints (`/api/orders`)

| Method | Endpoint                  | Auth  | Description                   |
| ------ | ------------------------- | ----- | ----------------------------- |
| POST   | `/`                       | Auth  | Create order                  |
| GET    | `/my`                     | Auth  | Get user's orders             |
| GET    | `/financial-summary`      | Auth  | Get financial summary         |
| GET    | `/pending`                | Admin | Get pending orders            |
| GET    | `/`                       | Admin | Get all orders                |
| GET    | `/:id/items`              | Admin | Get order items               |
| GET    | `/:id/items-customer`     | Auth  | Get order items (customer)    |
| POST   | `/:id/approve`            | Admin | Admin approve order           |
| POST   | `/:id/reject`             | Admin | Admin reject order            |
| POST   | `/:id/customer-confirm`   | Auth  | Customer confirm order        |
| POST   | `/:id/customer-reject`    | Auth  | Customer reject order         |
| POST   | `/:id/mark-paid`          | Admin | Mark order as paid            |
| POST   | `/:id/mark-paid-customer` | Auth  | Mark order as paid (customer) |
| POST   | `/:id/ship`               | Admin | Add shipping details          |
| POST   | `/:id/deliver`            | Admin | Mark as delivered             |

### 8.4 Inventory Endpoints (`/api/inventory`)

| Method | Endpoint                | Auth  | Description            |
| ------ | ----------------------- | ----- | ---------------------- |
| POST   | `/stock-in`             | Admin | Add stock              |
| POST   | `/stock-out`            | Admin | Remove stock           |
| GET    | `/:productId/available` | Auth  | Get available quantity |

### 8.5 Notification Endpoints (`/api/notifications`)

| Method | Endpoint | Auth | Description            |
| ------ | -------- | ---- | ---------------------- |
| GET    | `/`      | Auth | Get user notifications |

### 8.6 Payment Endpoints (`/api/payments`)

| Method | Endpoint                 | Auth | Description           |
| ------ | ------------------------ | ---- | --------------------- |
| GET    | `/razorpay-key`          | Auth | Get Razorpay key      |
| POST   | `/razorpay-create-order` | Auth | Create Razorpay order |

### 8.7 Report Endpoints (`/api/reports`)

| Method | Endpoint  | Auth  | Description           |
| ------ | --------- | ----- | --------------------- |
| GET    | `/profit` | Admin | Get financial summary |

---

## 9. Database Schema

### 9.1 Core Tables

**users**

- `user_id` (PK)
- `name`, `email`, `encrypted_password`
- `role` (admin/customer)
- `status` (pending/approved/rejected)
- `business_name`, `location`, `phone_number`
- `created_at`, `updated_at`

**products**

- `product_id` (PK)
- `productName`, `image_url`, `selling_price`
- `description`, `category`, `company`
- `created_at`, `updated_at`

**orders**

- `order_id` (PK)
- `user_id` (FK)
- `order_date`, `status`, `approval_status`
- `payment_mode`, `payment_status`
- `total_amount`, `delivery_address`
- `delivery_guy_name`, `expected_delivery_date`
- `rejection_reason`, `invoice_number`

**order_items**

- `order_item_id` (PK)
- `order_id` (FK), `product_id` (FK)
- `quantity`, `selling_price`, `cost_price_at_sale`

**inventory_transaction**

- `transaction_id` (PK)
- `product_id` (FK)
- `quantity_added` (positive for stock-in, negative for stock-out)
- `cost_price`, `transaction_date`
- `transaction_type` (stock_in/stock_out)

**notifications**

- `id` (PK)
- `user_id` (FK)
- `message`, `type` (email/app)
- `status` (read/unread)
- `created_at`

**operating_expense**

- `expense_id` (PK)
- `amount`, `description`, `expense_date`
- `created_at`

### 9.2 Relationships

- `users` 1:N `orders`
- `orders` 1:N `order_items`
- `products` 1:N `order_items`
- `products` 1:N `inventory_transaction`
- `users` 1:N `notifications`

### 9.3 Key Calculations

**Product Current Count**:

```sql
SELECT COALESCE(SUM(quantity_added), 0) as current_count
FROM inventory_transaction
WHERE product_id = ?
```

**FIFO Cost Calculation**:

- Orders stock-in batches by date
- Subtracts prior stock-outs from earliest batches
- Consumes from oldest available batches
- Calculates weighted average cost

---

## 10. Security & Authentication

### 10.1 Authentication Flow

1. **Registration**: User registers → Status: "pending"
2. **Admin Approval**: Admin approves → Status: "approved"
3. **Login**: User logs in → JWT token generated
4. **Token Storage**: JWT stored in HTTP-only cookie
5. **Request Validation**: Middleware validates token on each request

### 10.2 JWT Token Structure

```typescript
{
  email: string;
  role: "admin" | "customer";
  userId: number;
}
```

### 10.3 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **HTTP-Only Cookies**: Prevents XSS attacks
- **CORS Configuration**: Restricts origin
- **Input Validation**: Zod schemas
- **SQL Injection Prevention**: Knex.js parameterized queries
- **File Upload Validation**: Multer with file type checks

### 10.4 Authorization Levels

1. **Public**: No authentication required
2. **Authenticated**: Requires valid JWT token
3. **Admin**: Requires JWT token + role = 'admin'

### 10.5 Password Reset Security

- OTP generation (6 digits)
- OTP expiration (10 minutes)
- OTP verification before password reset
- Secure password hashing on reset

---

## 11. Deployment Considerations

### 11.1 Environment Variables

**Backend (.env)**:

```
PORT=4000
NODE_ENV=production
JWT_SECRET=your_secret_key
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=appuser
MYSQL_PASSWORD=secure_password
MYSQL_DATABASE=distribution_db
REDIS_HOST=localhost
REDIS_PORT=6379
CLIENT_URL=http://localhost:5173
SMTP_FROM_EMAIL=your_email@gmail.com
SMTP_FROM_PASSWORD=app_password
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

### 11.2 Build Process

**Backend**:

```bash
npm run build  # Compiles TypeScript to JavaScript
npm start      # Runs compiled code
```

**Frontend**:

```bash
npm run build  # Creates production build
npm run preview # Preview production build
```

### 11.3 Database Migrations

```bash
cd backend
npm run migrate  # Run pending migrations
npm run seed     # Seed initial data
```

### 11.4 Static Files

- Product images: `backend/public/uploads/`
- Invoices: `backend/public/invoices/`
- Served via Express static middleware at `/public`

### 11.5 Caching Strategy

- **Redis**: Product list caching (60s TTL)
- **Cache Invalidation**: On product create/update/delete
- **Fallback**: Direct database query if cache miss

### 11.6 Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong `JWT_SECRET`
- [ ] Configure secure cookies (`secure: true` in production)
- [ ] Set up SSL/TLS certificates
- [ ] Configure CORS for production domain
- [ ] Set up database backups
- [ ] Configure Redis persistence
- [ ] Set up monitoring and logging
- [ ] Configure email service (SMTP)
- [ ] Set up Razorpay production keys
- [ ] Configure file upload limits
- [ ] Set up error tracking (e.g., Sentry)

---

## 12. Key Design Patterns

### 12.1 Layered Architecture

- Clear separation: Routes → Controllers → Services → Repositories
- Each layer has single responsibility
- Easy to test and maintain

### 12.2 Repository Pattern

- Abstracts database access
- Makes testing easier
- Centralizes query logic
- Easy to swap database implementations

### 12.3 Service Layer Pattern

- Business logic separation
- Orchestrates multiple repositories
- Handles complex operations
- Reusable across controllers

### 12.4 Middleware Pattern

- Request preprocessing
- Authentication/authorization
- Error handling
- Reusable across routes

### 12.5 Context Pattern (Frontend)

- Global state management
- Avoids prop drilling
- Centralized state updates
- Easy to access from any component

### 12.6 Singleton Pattern

- Database connection (`db.ts`)
- Redis connection
- Ensures single instance

---

## 13. Error Handling

### 13.1 Backend Error Handling

**Validation Errors**:

- Zod schema validation
- Returns 400 with field-specific errors
- User-friendly error messages

**Authentication Errors**:

- 401: Unauthenticated
- 403: Forbidden (wrong role)

**Business Logic Errors**:

- 409: Conflict (e.g., insufficient stock)
- 404: Not found
- 500: Internal server error

**Error Response Format**:

```json
{
  "error": "User-friendly error message"
}
```

### 13.2 Frontend Error Handling

**Error Handler Utility**:

- Extracts user-friendly messages
- Handles JSON parsing errors
- Maps status codes to messages
- Prevents app crashes

**Error Display**:

- Shows error messages in UI
- Logs to console for debugging
- Graceful degradation

**Error Handling Flow**:

```
API Call → Response → Check status
  ├── Success: Parse JSON, update state
  └── Error: Extract message, show to user
```

### 13.3 Common Error Scenarios

1. **Network Errors**: Connection timeout, server unavailable
2. **Validation Errors**: Invalid input data
3. **Authentication Errors**: Expired token, invalid credentials
4. **Authorization Errors**: Insufficient permissions
5. **Business Logic Errors**: Insufficient stock, invalid state transitions
6. **Server Errors**: Database errors, external service failures

---

## 14. Testing Considerations

### 14.1 Unit Testing

- **Services**: Business logic
- **Repositories**: Database queries (with test DB)
- **Utils**: Helper functions
- **Middleware**: Request processing

### 14.2 Integration Testing

- API endpoints
- Authentication flow
- Order workflow
- Payment processing

### 14.3 Frontend Testing

- Component rendering
- User interactions
- API integration
- Context providers

### 14.4 Test Structure (Recommended)

```
backend/
├── src/
└── tests/
    ├── unit/
    │   ├── services/
    │   ├── repositories/
    │   └── utils/
    └── integration/
        └── api/

frontend/
├── src/
└── tests/
    ├── components/
    ├── pages/
    └── utils/
```

### 14.5 Testing Tools

- **Backend**: Jest, Supertest
- **Frontend**: React Testing Library, Jest
- **E2E**: Playwright, Cypress

---

## 15. Future Enhancements

### 15.1 Potential Improvements

**Real-time Features**:

- WebSocket for real-time notifications
- Live order status updates
- Real-time inventory alerts

**Performance**:

- Image optimization and CDN
- Database query optimization
- Advanced caching strategies
- Lazy loading for large lists

**Features**:

- Advanced search and filtering
- Order tracking system
- Email templates
- Analytics dashboard
- Multi-currency support
- Inventory alerts
- Automated reports
- Mobile app (React Native)

**Technical**:

- GraphQL API
- Microservices architecture
- Docker containerization
- Kubernetes orchestration
- CI/CD pipeline
- Automated testing
- Performance monitoring
- Error tracking (Sentry)

### 15.2 Scalability Considerations

- **Horizontal Scaling**: Load balancers, multiple server instances
- **Database Scaling**: Read replicas, sharding
- **Caching**: Redis cluster, CDN
- **Queue System**: BullMQ for background jobs
- **File Storage**: S3 or similar for images/invoices

---

## 16. Code Quality & Best Practices

### 16.1 TypeScript Usage

- **Strict Mode**: Enabled for type safety
- **Type Definitions**: Comprehensive types for all entities
- **Interface Segregation**: Small, focused interfaces
- **Type Guards**: Runtime type checking

### 16.2 Code Organization

- **Single Responsibility**: Each function/class has one purpose
- **DRY Principle**: Don't Repeat Yourself
- **Separation of Concerns**: Clear layer boundaries
- **Naming Conventions**: Descriptive, consistent names

### 16.3 Documentation

- **Code Comments**: Complex logic explained
- **JSDoc**: Function documentation
- **README**: Setup and usage instructions
- **API Documentation**: Endpoint descriptions

### 16.4 Version Control

- **Git Workflow**: Feature branches, pull requests
- **Commit Messages**: Clear, descriptive
- **Code Review**: Peer review process
- **Changelog**: Track changes

---

## Conclusion

This Distribution Channel Management System follows industry best practices with:

- **Clear separation of concerns**
- **Scalable architecture**
- **Type safety** (TypeScript)
- **Security** (JWT, bcrypt, validation)
- **Performance** (Redis caching)
- **Maintainability** (Layered architecture)

The codebase is well-organized, making it easy to:

- Add new features
- Debug issues
- Onboard new developers
- Scale the application

### Key Strengths

1. **Modular Design**: Each component has a clear purpose
2. **Type Safety**: TypeScript prevents many runtime errors
3. **Security First**: Authentication, authorization, input validation
4. **Performance Optimized**: Caching, efficient queries
5. **User Experience**: Clear error messages, intuitive UI
6. **Maintainable**: Well-structured, documented code

### Learning Resources

- **Express.js**: https://expressjs.com/
- **React**: https://react.dev/
- **TypeScript**: https://www.typescriptlang.org/
- **Knex.js**: https://knexjs.org/
- **React Router**: https://reactrouter.com/

---

**Document Version**: 1.0  
**Last Updated**: November 2024  
**Maintained By**: Development Team

---

## Appendix A: Quick Reference

### A.1 Common Commands

```bash
# Backend
cd backend
npm run dev        # Start development server
npm run build      # Build for production
npm run start      # Start production server
npm run migrate    # Run database migrations

# Frontend
cd frontend
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
```

### A.2 File Locations

- **Backend Entry**: `backend/src/server.ts`
- **Frontend Entry**: `frontend/src/main.tsx`
- **Database Config**: `backend/src/db.ts`
- **App Config**: `backend/src/app.ts`
- **Routes**: `backend/src/routes/`
- **Controllers**: `backend/src/controllers/`
- **Services**: `backend/src/services/`
- **Repositories**: `backend/src/repositories/`

### A.3 Important Environment Variables

- `JWT_SECRET`: Secret key for JWT tokens
- `MYSQL_*`: Database connection details
- `REDIS_*`: Redis connection details
- `SMTP_*`: Email service configuration
- `RAZORPAY_*`: Payment gateway keys

---

**End of Document**
