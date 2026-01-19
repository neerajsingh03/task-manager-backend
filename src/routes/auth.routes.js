import express from "express";
import * as authController from '../controllers/auth.controller.js';
import { validate } from "../middlewares/validate.middleware.js";
import { registerSchema } from "../validations/auth.validation.js";
import { loginSchema } from "../validations/auth.validation.js";
import { loginLimiter } from "../middlewares/rateLimit.middleware.js";
import { protect } from '../middlewares/auth.middleware.js';
const router = express.Router();

router.post("/register", validate(registerSchema), authController.register);
router.post("/login",loginLimiter,validate(loginSchema),authController.login);
router.post('/logout', protect,authController.logout);
export default router;

