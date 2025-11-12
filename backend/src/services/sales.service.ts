import { formatISO } from "date-fns";
import { Between, In, LessThanOrEqual, MoreThanOrEqual, type EntityManager } from "typeorm";
import { AppDataSource } from "../config/data-source";
import type { SaleCreateInput } from "../models/sale.model";
import { HttpError } from "../middlewares/error.middleware";
import { generateInvoicePdf, type SaleWithItems } from "../utils/pdf";
import { Sale } from "../entities/Sale";
import { SaleItem } from "../entities/SaleItem";
import { Champagne } from "../entities/Champagne";
import { StockMovement, MovementType } from "../entities/StockMovement";
import { ImportItem } from "../entities/ImportItem";
import { Client } from "../entities/Client";

const toNumber = (value: unknown) => Number(value ?? 0);

const computeAverageUnitCost = async (manager: EntityManager, champagneId: number) => {
  const importItemRepository = manager.getRepository(ImportItem);
  const items = await importItemRepository.find({
    where: { champagne: { id: champagneId } },
  });

  if (items.length === 0) {
    return 0;
  }

  const aggregate = items.reduce(
    (acc, item) => ({
      totalCost: acc.totalCost + item.quantity * toNumber(item.unitCost),
      totalQuantity: acc.totalQuantity + item.quantity,
    }),
    { totalCost: 0, totalQuantity: 0 },
  );

  return aggregate.totalQuantity === 0 ? 0 : aggregate.totalCost / aggregate.totalQuantity;
};

export class SalesService {
  static async list(from?: Date, to?: Date) {
    const repository = AppDataSource.getRepository(Sale);
    const where: Record<string, unknown> = {};

    if (from && to) {
      where.date = Between(from, to);
    } else if (from) {
      where.date = MoreThanOrEqual(from);
    } else if (to) {
      where.date = LessThanOrEqual(to);
    }

    return repository.find({
      where,
      order: { date: "DESC" },
      relations: ["items", "items.champagne", "client"],
    });
  }

  static async getById(id: number) {
    const repository = AppDataSource.getRepository(Sale);
    const sale = await repository.findOne({
      where: { id },
      relations: ["items", "items.champagne", "client"],
    });

    if (!sale) {
      throw new HttpError(404, "Sale not found");
    }

    return sale;
  }

  static async create(payload: SaleCreateInput) {
    return AppDataSource.transaction(async (manager) => {
      const saleRepository = manager.getRepository(Sale);
      const saleItemRepository = manager.getRepository(SaleItem);
      const champagneRepository = manager.getRepository(Champagne);
      const movementRepository = manager.getRepository(StockMovement);
      const clientRepository = manager.getRepository(Client);

      const champagneIds = payload.items.map((item) => item.champagneId);
      const champagnes = await champagneRepository.find({
        where: { id: In(champagneIds) },
      });

      if (champagnes.length !== champagneIds.length) {
        throw new HttpError(404, "One or more champagnes not found");
      }

      const champagneMap = new Map(champagnes.map((champagne) => [champagne.id, champagne]));

      const client =
        payload.clientId !== undefined
          ? await clientRepository.findOne({ where: { id: payload.clientId } })
          : null;

      if (payload.clientId && !client) {
        throw new HttpError(404, `Client ${payload.clientId} not found`);
      }

      const resolvedClientName =
        payload.clientName && payload.clientName.trim().length > 0
          ? payload.clientName
          : client?.name ?? null;
      if (!resolvedClientName) {
        throw new HttpError(400, "Client name is required");
      }

      const resolvedClientEmail =
        payload.clientEmail && payload.clientEmail.trim().length > 0
          ? payload.clientEmail
          : client?.email ?? null;
      const resolvedClientPhone =
        payload.clientPhone && payload.clientPhone.trim().length > 0
          ? payload.clientPhone
          : client?.phone ?? null;

      let totalAmount = 0;
      let totalCost = 0;

      const saleItems: SaleItem[] = [];

      for (const item of payload.items) {
        const champagne = champagneMap.get(item.champagneId);
        if (!champagne) {
          throw new HttpError(404, `Champagne ${item.champagneId} not found`);
        }

        if (champagne.quantity < item.quantity) {
          throw new HttpError(400, `Insufficient stock for ${champagne.name}`);
        }

        const resolvedUnitCost =
          item.unitCost !== undefined
            ? Number(item.unitCost)
            : await computeAverageUnitCost(manager, champagne.id);

        const unitPriceValue = Number(item.unitPrice);

        const lineTotal = unitPriceValue * item.quantity;
        const lineCost = resolvedUnitCost * item.quantity;

        totalAmount += lineTotal;
        totalCost += lineCost;

        const saleItem = saleItemRepository.create({
          champagne,
          quantity: item.quantity,
          unitPrice: unitPriceValue.toFixed(2),
          unitCost: resolvedUnitCost.toFixed(2),
        });
        saleItems.push(saleItem);
      }

      const sale = saleRepository.create({
        clientName: resolvedClientName,
        clientEmail: resolvedClientEmail,
        clientPhone: resolvedClientPhone,
        notes: payload.notes ?? null,
        date: payload.date ?? new Date(),
        totalAmount: totalAmount.toFixed(2),
        totalCost: totalCost.toFixed(2),
        client: client ?? null,
        items: saleItems,
      });

      const savedSale = await saleRepository.save(sale);

      for (const item of payload.items) {
        const champagne = champagneMap.get(item.champagneId)!;
        champagne.quantity -= item.quantity;
        await champagneRepository.save(champagne);

        const movement = movementRepository.create({
          champagne,
          type: MovementType.OUT,
          quantity: item.quantity,
          reason: `Sale #${savedSale.id}`,
        });
        await movementRepository.save(movement);
      }

      return saleRepository.findOneOrFail({
        where: { id: savedSale.id },
        relations: ["items", "items.champagne", "client"],
      });
    });
  }

  static async getInvoicePdf(id: number) {
    const sale = (await this.getById(id)) as SaleWithItems;
    return generateInvoicePdf(sale);
  }

  static async exportCsv(from?: Date, to?: Date) {
    const sales = await this.list(from, to);

    const rows = sales.flatMap((sale) =>
      sale.items.map((item) => [
        sale.id,
        formatISO(sale.date),
        JSON.stringify(sale.clientName),
        JSON.stringify(item.champagne.name),
        item.quantity,
        toNumber(item.unitPrice).toFixed(2),
        toNumber(item.unitCost).toFixed(2),
        (toNumber(item.unitPrice) * item.quantity).toFixed(2),
      ]),
    );

    const header = [
      "saleId",
      "date",
      "clientName",
      "champagne",
      "quantity",
      "unitPrice",
      "unitCost",
      "lineTotal",
    ].join(",");

    const body = rows.map((row) => row.join(",")).join("\n");
    const csv = `${header}\n${body}`;

    return Buffer.from(csv, "utf-8");
  }
}

