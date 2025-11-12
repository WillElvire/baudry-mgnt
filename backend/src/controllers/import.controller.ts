import type { Request, Response } from "express";
import { ImportService } from "../services/import.service";

export class ImportController {
  static async list(_req: Request, res: Response) {
    const imports = await ImportService.list();
    res.json(imports);
  }

  static async create(req: Request, res: Response) {
    const batch = await ImportService.create(req.body);
    res.status(201).json(batch);
  }
}

