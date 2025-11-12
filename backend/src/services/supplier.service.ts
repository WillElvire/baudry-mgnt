import { AppDataSource } from "../config/data-source";
import { Supplier } from "../entities/Supplier";
import type { SupplierCreateInput, SupplierUpdateInput } from "../models/supplier.model";
import { HttpError } from "../middlewares/error.middleware";

export class SupplierService {
  static repository() {
    return AppDataSource.getRepository(Supplier);
  }

  static async list() {
    return this.repository().find({ order: { name: "ASC" } });
  }

  static async getById(id: number) {
    const supplier = await this.repository().findOne({ where: { id } });
    if (!supplier) {
      throw new HttpError(404, "Supplier not found");
    }
    return supplier;
  }

  static async create(payload: SupplierCreateInput) {
    const repository = this.repository();
    const existing = await repository.findOne({ where: { name: payload.name } });
    if (existing) {
      throw new HttpError(409, "Supplier already exists");
    }

    const supplier = repository.create({
      name: payload.name,
      email: payload.email ?? null,
      phone: payload.phone ?? null,
      address: payload.address ?? null,
      notes: payload.notes ?? null,
    });

    return repository.save(supplier);
  }

  static async update(id: number, payload: SupplierUpdateInput) {
    const repository = this.repository();
    const supplier = await this.getById(id);

    if (payload.name && payload.name !== supplier.name) {
      const existing = await repository.findOne({ where: { name: payload.name } });
      if (existing && existing.id !== id) {
        throw new HttpError(409, "Another supplier already uses this name");
      }
    }

    repository.merge(supplier, {
      name: payload.name ?? supplier.name,
      email: payload.email ?? supplier.email,
      phone: payload.phone ?? supplier.phone,
      address: payload.address ?? supplier.address,
      notes: payload.notes ?? supplier.notes,
    });

    return repository.save(supplier);
  }

  static async remove(id: number) {
    const repository = this.repository();
    await this.getById(id);
    await repository.delete(id);
  }
}

