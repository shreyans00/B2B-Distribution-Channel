# Resume Points - B2B Distribution Channel Management System

## Ready-to-Use Resume Bullet Points

**• Developed a full-stack B2B distribution management system** using Node.js, Express, TypeScript (backend) and React, TypeScript, Vite (frontend) with layered architecture, implementing responsive admin and customer dashboards with role-based access control, MySQL database with Knex.js migrations, and Redis caching for performance optimization.

**• Designed and implemented secure authentication system** using JWT tokens stored in HttpOnly cookies with bcrypt password hashing, supporting user registration with admin approval workflow, password reset via OTP email verification, and role-based access control (RBAC) for Admin and Customer roles with protected routes.

**• Built comprehensive order management system** with multi-stage approval workflow (Customer → Admin → Customer → Shipping → Delivery), integrated Razorpay payment gateway for online payments and COD support, automated PDF invoice generation using PDFKit upon delivery, and real-time status tracking reducing manual coordination by 80%.

**• Implemented FIFO (First-In-First-Out) inventory costing system** that automatically calculates Cost of Goods Sold (COGS) by tracking stock-in batches with cost prices and consuming oldest stock first during sales, with real-time availability calculation preventing overselling and maintaining accurate inventory levels for financial reporting.

**• Developed financial reporting and analytics system** calculating Total Revenue, COGS, Gross Profit, Operating Expenses, and Net Profit for date-range queries using FIFO costing from inventory transactions, automating previously manual spreadsheet calculations and providing real-time profitability insights for data-driven business decisions.

**• Integrated payment gateway (Razorpay) and dual-channel notification system** supporting email notifications via Nodemailer and in-app notifications stored in database, with event-driven triggers for order status changes, approvals, and deliveries, improving user engagement and reducing support queries through proactive communication.

---

## Key Technologies

**Backend:** Node.js, Express.js, TypeScript, MySQL, Knex.js, Redis, JWT, bcrypt, Nodemailer, PDFKit, Multer, Zod, Razorpay API

**Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Axios, Context API

**DevOps:** Docker, Docker Compose, Environment Variables

**Architecture:** Layered Architecture, RESTful APIs, MVC Pattern, Repository Pattern
