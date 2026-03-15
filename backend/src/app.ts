import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { config } from "./config";
import { authRoutes } from "./routes/authRoutes";
import { productRoutes } from "./routes/productRoutes";
import { inventoryRoutes } from "./routes/inventoryRoutes";
import { reportsRoutes } from "./routes/reportsRoutes";
import { ordersRoutes } from "./routes/ordersRoutes";
import { notificationsRoutes } from "./routes/notificationsRoutes";
import { paymentsRoutes } from "./routes/paymentsRoutes";

export const createApp = () => {
  const app = express();

  app.use(cors({ origin: config.urls.client, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());

  // Static files for product images
  app.use("/public", express.static(path.resolve(process.cwd(), "public")));

  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use("/api/auth", authRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/inventory", inventoryRoutes);
  app.use("/api/orders", ordersRoutes);
  app.use("/api/reports", reportsRoutes);
  app.use("/api/notifications", notificationsRoutes);
  app.use("/api/payments", paymentsRoutes);

  // Global error handler (must be last)
  app.use((error: any, _req: any, res: any, _next: any) => {
    console.error("[Global Error Handler]:", error);
    res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  });

  return app;
};
