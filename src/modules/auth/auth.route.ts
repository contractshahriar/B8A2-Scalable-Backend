import { Router } from "express";
import validate from "@/middlewares/validate.middleware";
import { authController } from "@/modules/auth/auth.controller";
import { signupSchema } from "@/modules/auth/auth.validation";

const router = Router();

router.post("/signup", validate(signupSchema), authController.signup);

export const authRoutes = router;
