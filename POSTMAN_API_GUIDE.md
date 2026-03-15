# Postman API Testing Guide

Complete guide for testing all APIs in Postman.

## Base URL
```
http://localhost:4000
```

---

## 🔐 Getting JWT Token

The application supports **both cookies and Authorization headers** for authentication. Choose the method that works best for you:

### Option 1: Get Token from Login Response (Easiest) ⭐

1. **Login Request:**
   - Method: `POST`
   - URL: `http://localhost:4000/api/auth/login`
   - Headers: `Content-Type: application/json`
   - Body (JSON):
   ```json
   {
     "email": "admin@example.com",
     "password": "admin123"
   }
   ```

2. **Response will include token:**
   ```json
   {
     "message": "Logged in",
     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
     "user": {
       "email": "admin@example.com",
       "role": "admin",
       "userId": 1
     }
   }
   ```

3. **Copy the `token` value** from the response

4. **Use in Postman:**
   - Add header: `Authorization: Bearer <your-token>`
   - Or use Postman's Authorization tab → Type: Bearer Token → Paste token

### Option 2: Use Cookie (Automatic)

1. Login as above
2. Postman automatically saves the cookie (`dc_session`)
3. Subsequent requests will automatically include the cookie
4. No manual setup needed!

**Both methods work!** The middleware accepts:
- ✅ `Authorization: Bearer <token>` header
- ✅ `Cookie: dc_session=<token>` cookie

---

## 📋 Complete API Endpoints List

### Health Check
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/health` | None | Health check |

---

### 🔑 Authentication APIs (`/api/auth`)

| Method | Endpoint | Auth | Description | Request Body |
|--------|----------|------|-------------|--------------|
| POST | `/api/auth/register` | None | Register new user | See below |
| POST | `/api/auth/login` | None | User login | `{email, password}` |
| POST | `/api/auth/logout` | Auth | User logout | None |
| GET | `/api/auth/me` | Auth | Get current user | None |
| GET | `/api/auth/users` | Admin | List all users | None |
| POST | `/api/auth/approve/:id` | Admin | Approve user | None |
| POST | `/api/auth/reject/:id` | Admin | Reject user | None |
| POST | `/api/auth/forgot-password` | None | Request password reset OTP | `{email}` |
| POST | `/api/auth/verify-otp` | None | Verify OTP | `{email, otp}` |
| POST | `/api/auth/reset-password` | None | Reset password | `{email, otp, new_password}` |

**Example Requests:**

**Register:**
```json
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "business_name": "John's Business",
  "location": "New York",
  "phone_number": "1234567890"
}
```

**Login:**
```json
POST /api/auth/login
{
  "email": "admin@example.com",
  "password": "admin123"
}
```

---

### 📦 Product APIs (`/api/products`)

| Method | Endpoint | Auth | Description | Request Body |
|--------|----------|------|-------------|--------------|
| GET | `/api/products` | None | List all products | None |
| GET | `/api/products/:id` | None | Get product by ID | None |
| POST | `/api/products` | Admin | Create product | FormData (see below) |
| PUT | `/api/products/:id` | Admin | Update product | FormData (see below) |
| DELETE | `/api/products/:id` | Admin | Delete product | None |

**Create/Update Product (FormData):**
- `productName`: string
- `selling_price`: string
- `description`: string
- `category`: string (optional)
- `company`: string (optional)
- `image`: file (optional)

**Example:**
```
POST /api/products
Content-Type: multipart/form-data

productName: "Product Name"
selling_price: "100.00"
description: "Product description"
category: "Category"
company: "Company Name"
image: [file]
```

---

### 📦 Inventory APIs (`/api/inventory`)

| Method | Endpoint | Auth | Description | Request Body |
|--------|----------|------|-------------|--------------|
| POST | `/api/inventory/stock-in` | Admin | Add stock | `{product_id, quantity, cost_price}` |
| POST | `/api/inventory/stock-out` | Admin | Remove stock | `{product_id, quantity}` |
| GET | `/api/inventory/:productId/available` | Auth | Get available quantity | None |

**Example Stock-In:**
```json
POST /api/inventory/stock-in
{
  "product_id": 1,
  "quantity": 100,
  "cost_price": "50.00"
}
```

**Example Stock-Out:**
```json
POST /api/inventory/stock-out
{
  "product_id": 1,
  "quantity": 10
}
```

---

### 🛒 Order APIs (`/api/orders`)

#### Customer Endpoints

| Method | Endpoint | Auth | Description | Request Body |
|--------|----------|------|-------------|--------------|
| POST | `/api/orders` | Auth | Create order | See below |
| GET | `/api/orders/my` | Auth | Get user's orders | None |
| GET | `/api/orders/financial-summary` | Auth | Get financial summary | Query: `?start=YYYY-MM-DD&end=YYYY-MM-DD` |
| GET | `/api/orders/:id/items-customer` | Auth | Get order items (customer) | None |
| POST | `/api/orders/:id/customer-confirm` | Auth | Customer confirm order | None |
| POST | `/api/orders/:id/customer-reject` | Auth | Customer reject order | None |
| POST | `/api/orders/:id/mark-paid-customer` | Auth | Mark order as paid (customer) | None |

#### Admin Endpoints

| Method | Endpoint | Auth | Description | Request Body |
|--------|----------|------|-------------|--------------|
| GET | `/api/orders/pending` | Admin | Get pending orders | None |
| GET | `/api/orders` | Admin | Get all orders | None |
| GET | `/api/orders/:id/items` | Admin | Get order items | None |
| POST | `/api/orders/:id/approve` | Admin | Admin approve order | None |
| POST | `/api/orders/:id/reject` | Admin | Admin reject order | None |
| POST | `/api/orders/:id/ship` | Admin | Add shipping details | `{delivery_guy_name, expected_delivery_date}` |
| POST | `/api/orders/:id/deliver` | Admin | Mark as delivered | None |
| POST | `/api/orders/:id/mark-paid` | Admin | Mark order as paid | None |

**Create Order:**
```json
POST /api/orders
{
  "items": [
    {
      "product_id": 1,
      "quantity": 2,
      "selling_price": "100.00"
    }
  ],
  "payment_mode": "online",
  "delivery_address": "123 Main St, City, State",
  "total_amount": "200.00"
}
```

**Ship Order:**
```json
POST /api/orders/:id/ship
{
  "delivery_guy_name": "John Delivery",
  "expected_delivery_date": "2025-02-25"
}
```

---

### 💳 Payment APIs (`/api/payments`)

| Method | Endpoint | Auth | Description | Request Body |
|--------|----------|------|-------------|--------------|
| GET | `/api/payments/razorpay-key` | Auth | Get Razorpay key | None |
| POST | `/api/payments/razorpay-create-order` | Auth | Create Razorpay order | `{amount, currency}` |

**Example:**
```json
POST /api/payments/razorpay-create-order
{
  "amount": 20000,
  "currency": "INR"
}
```

---

### 🔔 Notification APIs (`/api/notifications`)

| Method | Endpoint | Auth | Description | Request Body |
|--------|----------|------|-------------|--------------|
| GET | `/api/notifications` | Auth | Get user notifications | None |

---

### 📊 Reports APIs (`/api/reports`)

| Method | Endpoint | Auth | Description | Query Params |
|--------|----------|------|-------------|--------------|
| GET | `/api/reports/profit` | Admin | Get financial summary | `?start=YYYY-MM-DD&end=YYYY-MM-DD` |

**Example:**
```
GET /api/reports/profit?start=2025-01-01&end=2025-02-28
```

---

## 🚀 Postman Setup Guide

### Step 1: Create Postman Collection

1. Open Postman
2. Create a new Collection: "Distribution Channel API"
3. Set collection variable: `base_url` = `http://localhost:4000`

### Step 2: Setup Authentication

**Method 1: Using Authorization Bearer Token (Recommended for Postman)**

1. Create an Environment: "Local Development"
2. Add variable: `base_url` = `http://localhost:4000`
3. Add variable: `token` = (will be set after login)

3. **Login and Extract Token:**
   - Make a login request
   - In the **Tests** tab of the login request, add:
   ```javascript
   if (pm.response.code === 200) {
       const jsonData = pm.response.json();
       pm.environment.set("token", jsonData.token);
       console.log("Token saved:", jsonData.token);
   }
   ```

4. **Use Token in Requests:**
   - In each authenticated request, go to **Authorization** tab
   - Type: **Bearer Token**
   - Token: `{{token}}`
   - Or add header manually: `Authorization: Bearer {{token}}`

**Method 2: Using Cookies (Automatic)**

1. Login first
2. Postman automatically saves and uses cookies
3. No additional setup needed - cookies are sent automatically!

**Method 3: Manual Cookie Header**

1. Extract token from login response
2. Add header manually: `Cookie: dc_session={{token}}`

### Step 3: Create Request Examples

#### 1. Health Check
```
GET {{base_url}}/health
```

#### 2. Register User
```
POST {{base_url}}/api/auth/register
Content-Type: application/json

{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123",
  "business_name": "Test Business",
  "location": "Test Location",
  "phone_number": "1234567890"
}
```

#### 3. Login
```
POST {{base_url}}/api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "admin123"
}
```

#### 4. Get Current User
```
GET {{base_url}}/api/auth/me
Authorization: Bearer {{token}}
```

#### 5. List Products
```
GET {{base_url}}/api/products
```

#### 6. Create Product (Admin)
```
POST {{base_url}}/api/products
Content-Type: multipart/form-data

productName: "New Product"
selling_price: "150.00"
description: "Product description"
category: "Electronics"
company: "Test Company"
image: [select file]
```

#### 7. Create Order
```
POST {{base_url}}/api/orders
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "items": [
    {
      "product_id": 1,
      "quantity": 2,
      "selling_price": "100.00"
    }
  ],
  "payment_mode": "cod",
  "delivery_address": "123 Test Street, Test City",
  "total_amount": "200.00"
}
```

---

## 🔧 Postman Collection JSON

You can import this collection directly into Postman:

```json
{
  "info": {
    "name": "Distribution Channel API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:4000"
    }
  ],
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "{{base_url}}/health",
          "host": ["{{base_url}}"],
          "path": ["health"]
        }
      }
    },
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"Test User\",\n  \"email\": \"test@example.com\",\n  \"password\": \"password123\",\n  \"business_name\": \"Test Business\",\n  \"location\": \"Test Location\",\n  \"phone_number\": \"1234567890\"\n}"
            },
            "url": {
              "raw": "{{base_url}}/api/auth/register",
              "host": ["{{base_url}}"],
              "path": ["api", "auth", "register"]
            }
          }
        },
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Content-Type",
                "value": "application/json"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"admin@example.com\",\n  \"password\": \"admin123\"\n}"
            },
            "url": {
              "raw": "{{base_url}}/api/auth/login",
              "host": ["{{base_url}}"],
              "path": ["api", "auth", "login"]
            }
          }
        }
      ]
    }
  ]
}
```

---

## 📝 Testing Checklist

### Authentication Flow
- [ ] Register new user
- [ ] Login as admin
- [ ] Login as customer
- [ ] Get current user (me)
- [ ] Logout

### Product Management (Admin)
- [ ] List all products
- [ ] Get product by ID
- [ ] Create product
- [ ] Update product
- [ ] Delete product

### Inventory Management (Admin)
- [ ] Add stock (stock-in)
- [ ] Remove stock (stock-out)
- [ ] Check available quantity

### Order Management
- [ ] Create order (customer)
- [ ] List my orders (customer)
- [ ] List pending orders (admin)
- [ ] Approve order (admin)
- [ ] Customer confirm order
- [ ] Ship order (admin)
- [ ] Deliver order (admin)

### Payments
- [ ] Get Razorpay key
- [ ] Create Razorpay order

### Reports (Admin)
- [ ] Get profit summary

---

## 🐛 Common Issues

### Issue: 401 Unauthenticated
**Solution:** Make sure you've logged in first and the cookie is being sent with the request.

### Issue: 403 Forbidden
**Solution:** Check if you're using an admin account for admin-only endpoints.

### Issue: Cookie not being sent
**Solution:** 
- Enable "Send cookies" in Postman settings
- Or manually add `Cookie: dc_session=<token>` header

### Issue: CORS errors
**Solution:** Make sure you're using `http://localhost:4000` and the backend CORS is configured for your origin.

---

## 💡 Tips

1. **Use Postman Environments** for different environments (dev, staging, prod)
2. **Save Responses** as examples for documentation
3. **Use Tests** to automatically extract tokens from responses
4. **Create Folders** in Postman to organize requests by feature
5. **Use Variables** for dynamic values (user IDs, order IDs, etc.)

---

## 🔗 Quick Reference

**Default Admin Credentials:**
- Email: `admin@example.com`
- Password: `admin123`

**Base URL:** `http://localhost:4000`

**Cookie Name:** `dc_session`

**Token Expiry:** 7 days

---

## 📚 Additional Resources

- Backend runs on: `http://localhost:4000`
- Frontend runs on: `http://localhost:5173`
- Health check: `GET http://localhost:4000/health`
