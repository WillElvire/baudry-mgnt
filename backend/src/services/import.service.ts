import { AppDataSource } from "../config/data-source";
import type { EntityManager } from "typeorm";
import type { ImportBatchCreateInput } from "../models/import.model";
import { HttpError } from "../middlewares/error.middleware";
import { Champagne } from "../entities/Champagne";
import { ImportBatch } from "../entities/ImportBatch";
import { ImportItem } from "../entities/ImportItem";
import { StockMovement, MovementType } from "../entities/StockMovement";
import { Supplier } from "../entities/Supplier";

export class ImportService {
  static async list() {
    const repository = AppDataSource.getRepository(ImportBatch);
    return repository.find({
      order: { importDate: "DESC" },
      relations: ["supplier", "items", "items.champagne"],
    });
  }

  static async create(payload: ImportBatchCreateInput) {
    return AppDataSource.transaction(async (manager: EntityManager) => {
      const champagneRepository = manager.getRepository(Champagne);
      const batchRepository = manager.getRepository(ImportBatch);
      const movementRepository = manager.getRepository(StockMovement);
      const itemRepository = manager.getRepository(ImportItem);
      const supplierRepository = manager.getRepository(Supplier);

      let totalCost = 0;
      const items: ImportItem[] = [];

      for (const item of payload.items) {
        const champagne = await champagneRepository.findOne({ where: { id: item.champagneId } });
        if (!champagne) {
          throw new HttpError(404, `Champagne ${item.champagneId} not found`);
        }

        champagne.quantity += item.quantity;
        await champagneRepository.save(champagne);

        const stockMovement = movementRepository.create({
          champagne,
          type: MovementType.IN,
          quantity: item.quantity,
          reason: payload.notes ?? null,
          reference: payload.invoiceRef ?? null,
        });
        await movementRepository.save(stockMovement);

        const unitCostValue = Number(item.unitCost);
        const importItem = itemRepository.create({
          champagne,
          quantity: item.quantity,
          unitCost: unitCostValue.toFixed(2),
        });
        items.push(importItem);

        totalCost += item.quantity * unitCostValue;
      }

      const supplier = await supplierRepository.findOne({ where: { id: payload.supplierId } });
      if (!supplier) {
        throw new HttpError(404, `Supplier ${payload.supplierId} not found`);
      }

      const batch = batchRepository.create({
        supplier,
        invoiceRef: payload.invoiceRef ?? null,
        importDate: payload.importDate ?? new Date(),
        notes: payload.notes ?? null,
        totalCost: totalCost.toFixed(2),
        items,
      });

      const saved = await batchRepository.save(batch);

      return batchRepository.findOne({
        where: { id: saved.id },
        relations: ["supplier", "items", "items.champagne"],
      });
    });
  }
}

