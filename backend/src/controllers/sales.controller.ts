import type { Request, Response } from "express";
import { SalesService } from "../services/sales.service";

export class SalesController {
  static async list(req: Request, res: Response) {
    const { from, to } = req.query as { from?: Date; to?: Date };
    const sales = await SalesService.list(from, to);
    res.json(sales);
  }

  static async get(req: Request, res: Response) {
    const sale = await SalesService.getById(Number(req.params.id));
    res.json(sale);
  }

  static async create(req: Request, res: Response) {
    const sale = await SalesService.create(req.body);
    res.status(201).json(sale);
  }

  static async invoice(req: Request, res: Response) {
    const pdfBuffer = await SalesService.getInvoicePdf(Number(req.params.id));
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="invoice-${req.params.id}.pdf"`);
    res.send(pdfBuffer);
  }

  static async exportCsv(req: Request, res: Response) {
    const { from, to } = req.query as { from?: Date; to?: Date };
    const csvBuffer = await SalesService.exportCsv(from, to);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=\"sales.csv\"");
    res.send(csvBuffer);
  }
}

