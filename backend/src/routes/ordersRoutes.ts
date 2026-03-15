import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth";
import {
  create,
  approve,
  reject,
  ship,
  deliver,
  markPaidController,
  listPending,
  listAll,
  getItems,
  getItemsCustomer,
  listMine,
  getFinancialSummary,
  customerConfirm,
  customerReject,
  markPaidCustomer,
} from "../controllers/ordersController";

export const ordersRoutes = Router();

// Customer
ordersRoutes.post("/", requireAuth, create);
ordersRoutes.get("/my", requireAuth, listMine);
ordersRoutes.get("/financial-summary", requireAuth, getFinancialSummary);
ordersRoutes.get("/:id/items-customer", requireAuth, getItemsCustomer);
ordersRoutes.post("/:id/customer-confirm", requireAuth, customerConfirm);
ordersRoutes.post("/:id/customer-reject", requireAuth, customerReject);
ordersRoutes.post("/:id/mark-paid-customer", requireAuth, markPaidCustomer);

// Admin list
ordersRoutes.get("/pending", requireAuth, requireAdmin, listPending);
ordersRoutes.get("/", requireAuth, requireAdmin, listAll);
ordersRoutes.get("/:id/items", requireAuth, requireAdmin, getItems);

// Admin
ordersRoutes.post("/:id/approve", requireAuth, requireAdmin, approve);
ordersRoutes.post("/:id/reject", requireAuth, requireAdmin, reject);
ordersRoutes.post("/:id/ship", requireAuth, requireAdmin, ship);
ordersRoutes.post("/:id/deliver", requireAuth, requireAdmin, deliver);
ordersRoutes.post(
  "/:id/mark-paid",
  requireAuth,
  requireAdmin,
  markPaidController
);
