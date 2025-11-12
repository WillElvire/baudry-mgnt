import { AppDataSource } from "../config/data-source";
import type { EntityManager } from "typeorm";
import type {
  ChampagneCreateInput,
  ChampagneUpdateInput,
  StockMovementInput,
} from "../models/champagne.model";
import { HttpError } from "../middlewares/error.middleware";
import { Champagne } from "../entities/Champagne";
import { StockMovement, MovementType } from "../entities/StockMovement";

export class ChampagneService {
  static async list() {
    const repository = AppDataSource.getRepository(Champagne);
    return repository.find({ order: { name: "ASC" } });
  }

  static async getById(id: number) {
    const repository = AppDataSource.getRepository(Champagne);
    const champagne = await repository.findOne({ where: { id } });
    if (!champagne) {
      throw new HttpError(404, "Champagne not found");
    }
    return champagne;
  }

  static async create(payload: ChampagneCreateInput) {
    return AppDataSource.transaction(async (manager: EntityManager) => {
      const champagneRepository = manager.getRepository(Champagne);
      const movementRepository = manager.getRepository(StockMovement);

      const champagne = champagneRepository.create({
        name: payload.name,
        vintage: payload.vintage ?? null,
        description: payload.description ?? null,
        quantity: payload.quantity ?? 0,
        unitPrice: Number(payload.unitPrice).toFixed(2),
      });

      await champagneRepository.save(champagne);

      if ((payload.quantity ?? 0) > 0) {
        const movement = movementRepository.create({
          champagne,
          type: MovementType.IN,
          quantity: payload.quantity ?? 0,
          reason: "Initial stock",
        });
        await movementRepository.save(movement);
      }

      return champagne;
    });
  }

  static async update(id: number, payload: ChampagneUpdateInput) {
    const repository = AppDataSource.getRepository(Champagne);
    const champagne = await this.getById(id);

    repository.merge(champagne, {
      name: payload.name ?? champagne.name,
      vintage: payload.vintage ?? champagne.vintage,
      description: payload.description ?? champagne.description,
      unitPrice:
        payload.unitPrice !== undefined
          ? Number(payload.unitPrice).toFixed(2)
          : champagne.unitPrice,
    });

    return repository.save(champagne);
  }

  static async remove(id: number) {
    const repository = AppDataSource.getRepository(Champagne);
    await this.getById(id);
    await repository.delete(id);
  }

  static async recordMovement(id: number, payload: StockMovementInput) {
    return AppDataSource.transaction(async (manager: EntityManager) => {
      const champagneRepository = manager.getRepository(Champagne);
      const movementRepository = manager.getRepository(StockMovement);

      const champagne = await champagneRepository.findOne({ where: { id }, lock: { mode: "pessimistic_write" } });
      if (!champagne) {
        throw new HttpError(404, "Champagne not found");
      }

      const movementType = payload.type === "IN" ? MovementType.IN : MovementType.OUT;

      const newQuantity =
        movementType === MovementType.IN
          ? champagne.quantity + payload.quantity
          : champagne.quantity - payload.quantity;

      if (newQuantity < 0) {
        throw new HttpError(400, "Insufficient stock for this movement");
      }

      champagne.quantity = newQuantity;
      await champagneRepository.save(champagne);

      const movement = movementRepository.create({
        champagne,
        quantity: payload.quantity,
        type: movementType,
        reason: payload.reason ?? null,
        reference: payload.reference ?? null,
      });
      await movementRepository.save(movement);

      return { movement, quantity: newQuantity };
    });
  }
}

