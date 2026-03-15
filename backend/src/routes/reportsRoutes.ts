import { Router } from "express";
import { profitSummary } from "../controllers/reportsController";
import { requireAuth, requireAdmin } from "../middleware/auth";

export const reportsRoutes = Router();

reportsRoutes.get("/profit", requireAuth, requireAdmin, profitSummary);
