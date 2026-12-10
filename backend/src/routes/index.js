import { Router } from "express";
import authRoutes from "./auth.routes.js";
import userRoutes from "./user.routes.js";
import companionRoutes from "./companion.routes.js";
import bookingRoutes from "./booking.routes.js";
import availabilityRoutes from "./availability.routes.js";
import registrationPaymentRoutes from "./registration-payment.routes.js";
import locationRoutes from "./location.routes.js";
import callRoutes from "./call.routes.js";
import notificationRoutes from "./notification.routes.js";
import planRoutes from "./plan.routes.js";
import subscriptionRoutes from "./subscription.routes.js";
import couponRoutes from "./coupon.routes.js";




const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/companions", companionRoutes);
router.use("/bookings", bookingRoutes);
router.use("/availability", availabilityRoutes);
router.use("/registration-payments", registrationPaymentRoutes);
router.use("/locations", locationRoutes);
router.use("/calls", callRoutes);
router.use("/notifications", notificationRoutes);
router.use("/plans", planRoutes);
router.use("/subscriptions", subscriptionRoutes);
router.use("/coupons", couponRoutes);


export default router;