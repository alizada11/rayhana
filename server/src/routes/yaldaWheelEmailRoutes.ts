import { Router, type RequestHandler } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../lib/auth";
import { requireAdmin } from "../middleware/requireAdmin";
import * as controller from "../controllers/yaldaWheelEmailController";
import * as rewardController from "../controllers/yaldaRewardController";

const router = Router();
const deliveryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
}) as unknown as RequestHandler;
const spinLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
}) as unknown as RequestHandler;

router.get("/availability", rewardController.availability);
router.post("/spin", spinLimiter, rewardController.spin);
router.post("/result", deliveryLimiter, controller.deliverResult);
router.get("/admin/settings", requireAuth(), requireAdmin, rewardController.getSpinLimit);
router.patch("/admin/settings", requireAuth(), requireAdmin, rewardController.updateSpinLimit);
router.get("/admin/results", requireAuth(), requireAdmin, controller.listResults);
router.get(
  "/admin/coupons",
  requireAuth(),
  requireAdmin,
  rewardController.listCoupons
);
router.post(
  "/admin/coupons",
  requireAuth(),
  requireAdmin,
  rewardController.createCoupon
);
router.patch(
  "/admin/coupons/:id",
  requireAuth(),
  requireAdmin,
  rewardController.updateCoupon
);
router.delete(
  "/admin/coupons/:id",
  requireAuth(),
  requireAdmin,
  rewardController.deleteCoupon
);

export default router;
