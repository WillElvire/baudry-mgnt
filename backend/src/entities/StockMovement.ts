import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from "typeorm";
import { Champagne } from "./Champagne";

export enum MovementType {
  IN = "IN",
  OUT = "OUT",
}

@Entity({ name: "stock_movements" })
export class StockMovement {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Champagne, (champagne) => champagne.stockMovements, { onDelete: "CASCADE" })
  champagne!: Champagne;

  @Column({ type: "enum", enum: MovementType })
  type!: MovementType;

  @Column({ type: "int" })
  quantity!: number;

  @Column({ type: "varchar", length: 255, nullable: true })
  reason!: string | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  reference!: string | null;

  @CreateDateColumn()
  createdAt!: Date;
}

