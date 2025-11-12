import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { validateBody } from "../middlewares/validation.middleware";
import { loginSchema, registerSchema } from "../models/auth.model";
import { authenticate, authorize } from "../middlewares/auth.middleware";

const router = Router();

router.post("/login", validateBody(loginSchema), AuthController.login);
router.post("/register", authenticate, authorize("ADMIN"), validateBody(registerSchema), AuthController.register);

export default router;

