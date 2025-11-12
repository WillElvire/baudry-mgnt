import { Router } from "express";
import { ClientController } from "../controllers/client.controller";
import { authenticate, authorize } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validation.middleware";
import { clientCreateSchema, clientUpdateSchema } from "../models/client.model";

const router = Router();

router.use(authenticate);

router.get("/", authorize("ADMIN", "EMPLOYEE"), ClientController.list);
router.get("/:id", authorize("ADMIN", "EMPLOYEE"), ClientController.get);
router.post("/", authorize("ADMIN"), validateBody(clientCreateSchema), ClientController.create);
router.put("/:id", authorize("ADMIN"), validateBody(clientUpdateSchema), ClientController.update);
router.delete("/:id", authorize("ADMIN"), ClientController.remove);

export default router;

