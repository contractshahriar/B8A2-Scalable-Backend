import { Router } from "express";
import validate from "@/middlewares/validate.middleware";
import { authController } from "@/modules/auth/auth.controller";
import { loginSchema, signupSchema } from "@/modules/auth/auth.validation";

const router = Router();

router.post("/signup", validate(signupSchema), authController.signup);
router.post("/login", validate(loginSchema), authController.login);

export const authRoutes = router;
