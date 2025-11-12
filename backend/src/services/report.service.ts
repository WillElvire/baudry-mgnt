import { Between } from "typeorm";
import { AppDataSource } from "../config/data-source";
import type { ReportQueryInput } from "../models/report.model";
import { Sale } from "../entities/Sale";
import { Champagne } from "../entities/Champagne";
import { StockMovement } from "../entities/StockMovement";

const toNumber = (value: unknown) => Number(value ?? 0);

export class ReportService {
  static async getOverview(params: ReportQueryInput) {
    const year = params.year ?? new Date().getFullYear();
    const from = new Date(year, 0, 1);
    const to = new Date(year + 1, 0, 1);

    const saleRepository = AppDataSource.getRepository(Sale);
    const champagneRepository = AppDataSource.getRepository(Champagne);
    const movementRepository = AppDataSource.getRepository(StockMovement);

    const sales = await saleRepository.find({
      where: {
        date: Between(from, to),
      },
      order: { date: "ASC" },
    });

    const monthly = Array.from({ length: 12 }, (_, index) => ({
      month: index + 1,
      totalAmount: 0,
      totalCost: 0,
      margin: 0,
    }));

    for (const sale of sales) {
      const monthIndex = sale.date.getMonth();
      const bucket = monthly[monthIndex];
      if (!bucket) {
        continue;
      }
      bucket.totalAmount += toNumber(sale.totalAmount);
      bucket.totalCost += toNumber(sale.totalCost);
      bucket.margin = bucket.totalAmount - bucket.totalCost;
    }

    const champagnes = await champagneRepository.find({
      order: { name: "ASC" },
    });

    const stockSummary = champagnes.map((champagne) => {
      const unitPrice = toNumber(champagne.unitPrice);
      return {
        id: champagne.id,
        name: champagne.name,
        vintage: champagne.vintage,
        quantity: champagne.quantity,
        unitPrice,
        stockValue: unitPrice * champagne.quantity,
      };
    });

    const totalStockValue = stockSummary.reduce((sum, item) => sum + item.stockValue, 0);

    const movements = await movementRepository.find({
      take: 20,
      order: { createdAt: "DESC" },
      relations: ["champagne"],
    });

    const recentMovements = movements.map((movement) => ({
      id: movement.id,
      champagne: movement.champagne?.name ?? "",
      vintage: movement.champagne?.vintage ?? null,
      type: movement.type,
      quantity: movement.quantity,
      reason: movement.reason ?? undefined,
      createdAt: movement.createdAt,
    }));

    return {
      year,
      monthly,
      stockSummary,
      totalStockValue,
      recentMovements,
    };
  }
}

