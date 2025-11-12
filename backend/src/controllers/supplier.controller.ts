import type { Request, Response } from "express";
import { SupplierService } from "../services/supplier.service";

export class SupplierController {
  static async list(_req: Request, res: Response) {
    const suppliers = await SupplierService.list();
    res.json(suppliers);
  }

  static async get(req: Request, res: Response) {
    const supplier = await SupplierService.getById(Number(req.params.id));
    res.json(supplier);
  }

  static async create(req: Request, res: Response) {
    const supplier = await SupplierService.create(req.body);
    res.status(201).json(supplier);
  }

  static async update(req: Request, res: Response) {
    const supplier = await SupplierService.update(Number(req.params.id), req.body);
    res.json(supplier);
  }

  static async remove(req: Request, res: Response) {
    await SupplierService.remove(Number(req.params.id));
    res.status(204).end();
  }
}

