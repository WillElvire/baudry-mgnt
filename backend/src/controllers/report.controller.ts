import type { Request, Response } from "express";
import { ReportService } from "../services/report.service";
import type { ReportQueryInput } from "../models/report.model";

export class ReportController {
  static async overview(req: Request, res: Response) {
    const report = await ReportService.getOverview(req.query as ReportQueryInput);
    res.json(report);
  }
}

