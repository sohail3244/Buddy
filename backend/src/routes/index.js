import { Router } from "express";
import authRoutes from "./auth.routes.js";
import userRoutes from "./user.routes.js";
import companionRoutes from "./companion.routes.js";
import bookingRoutes from "./booking.routes.js";
import availabilityRoutes from "./availability.routes.js";




const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/companions", companionRoutes);
router.use("/bookings", bookingRoutes);
router.use("/availability", availabilityRoutes);


export default router;