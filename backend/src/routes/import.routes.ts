import { Router } from "express";
import { ImportController } from "../controllers/import.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validation.middleware";
import { importBatchCreateSchema } from "../models/import.model";

const router = Router();

router.use(authenticate);

router.get("/", authorize("ADMIN", "EMPLOYEE"), ImportController.list);
router.post("/", authorize("ADMIN"), validateBody(importBatchCreateSchema), ImportController.create);

export default router;

