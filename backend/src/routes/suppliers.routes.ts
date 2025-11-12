import { Router } from "express";
import { SupplierController } from "../controllers/supplier.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validation.middleware";
import { supplierCreateSchema, supplierUpdateSchema } from "../models/supplier.model";

const router = Router();

router.use(authenticate);

router.get("/", authorize("ADMIN", "EMPLOYEE"), SupplierController.list);
router.get("/:id", authorize("ADMIN", "EMPLOYEE"), SupplierController.get);
router.post("/", authorize("ADMIN"), validateBody(supplierCreateSchema), SupplierController.create);
router.put("/:id", authorize("ADMIN"), validateBody(supplierUpdateSchema), SupplierController.update);
router.delete("/:id", authorize("ADMIN"), SupplierController.remove);

export default router;

