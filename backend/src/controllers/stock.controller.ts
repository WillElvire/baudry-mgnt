import type { Request, Response } from "express";
import { ChampagneService } from "../services/champagne.service";

export class StockController {
  static async list(_req: Request, res: Response) {
    const champagnes = await ChampagneService.list();
    res.json(champagnes);
  }

  static async get(req: Request, res: Response) {
    const champagne = await ChampagneService.getById(Number(req.params.id));
    res.json(champagne);
  }

  static async create(req: Request, res: Response) {
    const champagne = await ChampagneService.create(req.body);
    res.status(201).json(champagne);
  }

  static async update(req: Request, res: Response) {
    const champagne = await ChampagneService.update(Number(req.params.id), req.body);
    res.json(champagne);
  }

  static async remove(req: Request, res: Response) {
    await ChampagneService.remove(Number(req.params.id));
    res.status(204).end();
  }

  static async recordMovement(req: Request, res: Response) {
    const result = await ChampagneService.recordMovement(Number(req.params.id), req.body);
    res.status(201).json(result);
  }
}

