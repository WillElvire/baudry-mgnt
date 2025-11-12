import { Router } from "express";
import { ReportController } from "../controllers/report.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { validateQuery } from "../middlewares/validation.middleware";
import { reportQuerySchema } from "../models/report.model";

const router = Router();

router.use(authenticate);

router.get(
  "/overview",
  authorize("ADMIN", "EMPLOYEE"),
  validateQuery(reportQuerySchema.partial()),
  ReportController.overview,
);

export default router;

