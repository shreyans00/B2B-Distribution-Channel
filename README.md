# B2B Distribution Portal

A complete B2B distribution management system with admin and customer portals.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Docker Desktop (for MySQL + Redis)
- npm or yarn

### 1. Start Database Services
```bash
# Start MySQL and Redis containers
docker compose up -d
```

### 2. Setup Backend
```bash
cd backend
npm install
npm run migrate  # Run database migrations
npm run seed     # Create admin user
npm run dev      # Start API server (port 4000)
```

### 3. Setup Frontend
```bash
cd frontend
npm install
npm run dev      # Start React app (port 5173)
```

### 4. Access the Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:4000
- **Admin Login**: admin@example.com / admin123

## 📋 Features Implemented

### ✅ Backend (Node.js/Express/TypeScript)
- **Authentication**: JWT with HttpOnly cookies, registration approval flow
- **Database**: MySQL with Knex migrations for all tables
- **Products**: CRUD with Redis caching and image upload
- **Inventory**: FIFO cost calculation and stock management  
- **Reports**: Profit/loss calculations with expense tracking
- **API Routes**: `/api/auth`, `/api/products`, `/api/inventory`, `/api/reports`

### ✅ Frontend (React/TypeScript/Vite)
- **Authentication**: Login/register pages with role-based access
- **Product Catalog**: Public product listing with images
- **Customer Dashboard**: Purchase history and financial summary
- **Admin Dashboard**: Management panels for users, products, orders, reports
- **Styling**: Tailwind CSS with responsive design

### ✅ Database Schema
- **Users**: Registration with approval workflow
- **Products**: Product catalog with images
- **Orders**: Order management with status tracking
- **Inventory**: Stock transactions with FIFO costing
- **Expenses**: Operating expense tracking
- **Notifications**: In-app and email notifications

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Customer registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - List all products (cached)
- `POST /api/products` - Add product (admin only)

### Inventory
- `POST /api/inventory/stock-in` - Add stock (admin only)
- `GET /api/inventory/:productId/available` - Check availability

### Reports
- `GET /api/reports/profit?start=YYYY-MM-DD&end=YYYY-MM-DD` - Profit summary

## 🎯 User Workflows

### Customer Registration Flow
1. Customer registers with business details
2. Account created with "pending" status
3. Admin receives notification
4. Admin approves/rejects registration
5. Customer notified via email/in-app

### Order Management Flow
1. Customer browses products
2. Adds items to cart
3. Submits order for approval
4. Admin reviews and approves/rejects
5. Order fulfillment and delivery tracking

### Inventory Management
1. Admin adds stock with cost price
2. System tracks FIFO batches
3. Sales automatically calculate COGS
4. Real-time availability updates

## 🏗️ Architecture

- **Backend**: Modular monolith with Express.js
- **Frontend**: React SPA with Vite
- **Database**: MySQL 8.0 with connection pooling
- **Cache**: Redis for product listings
- **Storage**: Local file system (ready for S3)
- **Auth**: JWT with HttpOnly cookies

## 📁 Project Structure

```
distribution_channel/
├── backend/                 # Node.js API server
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── services/       # Business logic
│   │   ├── repositories/   # Data access
│   │   ├── middleware/      # Auth, upload, etc.
│   │   ├── routes/        # API routes
│   │   └── utils/         # JWT, Redis helpers
│   ├── migrations/         # Database migrations
│   └── seeds/             # Initial data
├── frontend/              # React application
│   ├── src/
│   │   ├── pages/         # Route components
│   │   ├── components/    # Reusable components
│   │   ├── contexts/     # React contexts
│   │   └── utils/        # API helpers
│   └── public/           # Static assets
├── public/               # Shared uploads
└── docker-compose.yml   # Database services
```

## 🔐 Security Features

- JWT authentication with HttpOnly cookies
- Role-based access control (admin/customer)
- Password hashing with bcrypt
- CORS configuration
- Input validation with Zod schemas

## 📊 Business Logic

### FIFO Inventory Costing
- Stock-in transactions tracked by batch
- Sales consume oldest stock first
- COGS calculated automatically
- Real-time availability updates

### Financial Reporting
- Total Revenue = Σ(quantity × selling_price)
- COGS = Σ(quantity × cost_price_at_sale)
- Gross Profit = Revenue - COGS
- Net Profit = Gross Profit - Operating Expenses

## 🚨 Troubleshooting

### Common Issues
1. **Docker not running**: Start Docker Desktop
2. **Port conflicts**: Check if ports 4000/5173 are free
3. **Database connection**: Ensure MySQL container is running
4. **Missing dependencies**: Run `npm install` in both directories

### Reset Everything
```bash
docker compose down -v  # Remove containers and volumes
docker compose up -d    # Recreate containers
cd backend && npm run migrate && npm run seed
```

## 🎉 Ready to Use!

The B2B Distribution Portal is now fully functional with:
- ✅ Complete user authentication system
- ✅ Product catalog with inventory management
- ✅ Order processing workflow
- ✅ Financial reporting and analytics
- ✅ Admin and customer dashboards
- ✅ Responsive modern UI

Start the services and begin testing the application!
