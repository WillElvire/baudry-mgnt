import { Router } from "express";
import { StockController } from "../controllers/stock.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validation.middleware";
import {
  champagneCreateSchema,
  champagneUpdateSchema,
  stockMovementSchema,
} from "../models/champagne.model";

const router = Router();

router.use(authenticate);

router.get("/", StockController.list);
router.get("/:id", StockController.get);

router.post("/", authorize("ADMIN"), validateBody(champagneCreateSchema), StockController.create);
router.put("/:id", authorize("ADMIN"), validateBody(champagneUpdateSchema), StockController.update);
router.delete("/:id", authorize("ADMIN"), StockController.remove);
router.post(
  "/:id/movements",
  authorize("ADMIN"),
  validateBody(stockMovementSchema),
  StockController.recordMovement,
);

export default router;

