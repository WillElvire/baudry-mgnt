import type { Request, Response } from "express";
import { ClientService } from "../services/client.service";

export class ClientController {
  static async list(_req: Request, res: Response) {
    const clients = await ClientService.list();
    res.json(clients);
  }

  static async get(req: Request, res: Response) {
    const client = await ClientService.getById(Number(req.params.id));
    res.json(client);
  }

  static async create(req: Request, res: Response) {
    const client = await ClientService.create(req.body);
    res.status(201).json(client);
  }

  static async update(req: Request, res: Response) {
    const client = await ClientService.update(Number(req.params.id), req.body);
    res.json(client);
  }

  static async remove(req: Request, res: Response) {
    await ClientService.remove(Number(req.params.id));
    res.status(204).end();
  }
}

