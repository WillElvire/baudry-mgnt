import { Router } from "express";
import { SalesController } from "../controllers/sales.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { validateBody, validateQuery } from "../middlewares/validation.middleware";
import { saleCreateSchema, saleQuerySchema } from "../models/sale.model";

const router = Router();

router.use(authenticate);

router.get(
  "/",
  authorize("ADMIN", "EMPLOYEE"),
  validateQuery(saleQuerySchema.partial()),
  SalesController.list,
);

router.get(
  "/export/csv",
  authorize("ADMIN"),
  validateQuery(saleQuerySchema.partial()),
  SalesController.exportCsv,
);

router.get("/:id", authorize("ADMIN", "EMPLOYEE"), SalesController.get);
router.get("/:id/invoice", authorize("ADMIN", "EMPLOYEE"), SalesController.invoice);
router.post("/", authorize("ADMIN", "EMPLOYEE"), validateBody(saleCreateSchema), SalesController.create);

export default router;

