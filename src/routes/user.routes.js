import express from "express";
import { getProfile } from "../controllers/user.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/rbac.middleware.js";
import { ROLES } from "../constants/roles.js";
const router = express.Router();

router.get("/me", protect,authorize(ROLES.ADMIN, ROLES.MANAGER, ROLES.USER), getProfile);
export default router;