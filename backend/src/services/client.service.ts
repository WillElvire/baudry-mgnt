import { AppDataSource } from "../config/data-source";
import { Client } from "../entities/Client";
import type { ClientCreateInput, ClientUpdateInput } from "../models/client.model";
import { HttpError } from "../middlewares/error.middleware";

export class ClientService {
  static repository() {
    return AppDataSource.getRepository(Client);
  }

  static async list() {
    return this.repository().find({ order: { name: "ASC" } });
  }

  static async getById(id: number) {
    const client = await this.repository().findOne({ where: { id } });
    if (!client) {
      throw new HttpError(404, "Client not found");
    }
    return client;
  }

  static async create(payload: ClientCreateInput) {
    const repository = this.repository();
    const existing = await repository.findOne({ where: { name: payload.name } });
    if (existing) {
      throw new HttpError(409, "Client already exists");
    }

    const client = repository.create({
      name: payload.name,
      email: payload.email ?? null,
      phone: payload.phone ?? null,
      address: payload.address ?? null,
      notes: payload.notes ?? null,
    });

    return repository.save(client);
  }

  static async update(id: number, payload: ClientUpdateInput) {
    const repository = this.repository();
    const client = await this.getById(id);

    if (payload.name && payload.name !== client.name) {
      const existing = await repository.findOne({ where: { name: payload.name } });
      if (existing && existing.id !== id) {
        throw new HttpError(409, "Another client already uses this name");
      }
    }

    repository.merge(client, {
      name: payload.name ?? client.name,
      email: payload.email ?? client.email,
      phone: payload.phone ?? client.phone,
      address: payload.address ?? client.address,
      notes: payload.notes ?? client.notes,
    });

    return repository.save(client);
  }

  static async remove(id: number) {
    const repository = this.repository();
    await this.getById(id);
    await repository.delete(id);
  }
}

