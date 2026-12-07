import { Router } from "express";
import { z } from "zod";

import {
  getIndianCities,
  getIndianStates,
} from "../controllers/location.controller.js";
import { validateQuery } from "../middleware/validate.middleware.js";

const router = Router();

const citiesQuerySchema = z.object({
  state: z.string().trim().min(1, "State is required").max(100),
});

router.get("/states", getIndianStates);
router.get("/cities", validateQuery(citiesQuerySchema), getIndianCities);

export default router;
