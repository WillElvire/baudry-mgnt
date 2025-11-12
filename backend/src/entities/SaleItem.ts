import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from "typeorm";
import { Champagne } from "./Champagne";
import { Sale } from "./Sale";

@Entity({ name: "sale_items" })
export class SaleItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "int" })
  quantity!: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  unitPrice!: string;

  @Column({ type: "decimal", precision: 10, scale: 2, default: 0 })
  unitCost!: string;

  @ManyToOne(() => Champagne, (champagne) => champagne.saleItems, { eager: true })
  champagne!: Champagne;

  @ManyToOne(() => Sale, (sale) => sale.items, { onDelete: "CASCADE" })
  sale!: Sale;

  @CreateDateColumn()
  createdAt!: Date;
}

