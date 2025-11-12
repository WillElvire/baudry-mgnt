import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from "typeorm";
import { SaleItem } from "./SaleItem";
import { StockMovement } from "./StockMovement";
import { ImportItem } from "./ImportItem";

@Entity({ name: "champagnes" })
export class Champagne {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ type: "int", nullable: true })
  vintage!: number | null;

  @Column({ type: "text", nullable: true })
  description!: string | null;

  @Column({ type: "int", default: 0 })
  quantity!: number;

  @Column({ type: "decimal", precision: 10, scale: 2, default: 0 })
  unitPrice!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => SaleItem, (item) => item.champagne)
  saleItems!: SaleItem[];

  @OneToMany(() => StockMovement, (movement) => movement.champagne)
  stockMovements!: StockMovement[];

  @OneToMany(() => ImportItem, (item) => item.champagne)
  importItems!: ImportItem[];
}

