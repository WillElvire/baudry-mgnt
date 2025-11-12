import "dotenv/config";
import { DataSource } from "typeorm";
import { User } from "../entities/User";
import { Champagne } from "../entities/Champagne";
import { ImportBatch } from "../entities/ImportBatch";
import { ImportItem } from "../entities/ImportItem";
import { Sale } from "../entities/Sale";
import { SaleItem } from "../entities/SaleItem";
import { StockMovement } from "../entities/StockMovement";
import { Supplier } from "../entities/Supplier";
import { Client } from "../entities/Client";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not defined");
}

const synchronize = process.env.TYPEORM_SYNCHRONIZE !== "false";
const logging = process.env.TYPEORM_LOGGING === "true";

export const AppDataSource = new DataSource({
  type: "mysql",
  url: databaseUrl,
  synchronize,
  logging,
  entities: [User, Champagne, Supplier, Client, ImportBatch, ImportItem, Sale, SaleItem, StockMovement],
  migrations: [],
});

