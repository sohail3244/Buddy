import { Router } from "express";

import PlanController from "../controllers/plan.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import roleMiddleware from "../middleware/role.middleware.js";

import {
  validateCreatePlan,
  validateUpdatePlan,
  validateListPlans,
} from "../validations/plan.validation.js";

const router = Router();

// GET /api/plans?page=1&limit=10
// Optional filters: isActive, billingInterval, search
router.get(
  "/",
  authMiddleware,
  validateListPlans,
  PlanController.getAllPlans,
);

// POST /api/plans
router.post(
  "/",
  authMiddleware,
  roleMiddleware("SUPER_ADMIN"),
  validateCreatePlan,
  PlanController.createPlan,
);

// GET /api/plans/:id
router.get(
  "/:id",
  authMiddleware,
  roleMiddleware("SUPER_ADMIN", "ADMIN"),
  PlanController.getPlanById,
);

// PATCH /api/plans/:id
router.patch(
  "/:id",
  authMiddleware,
  roleMiddleware("SUPER_ADMIN"),
  validateUpdatePlan,
  PlanController.updatePlan,
);

export default router;