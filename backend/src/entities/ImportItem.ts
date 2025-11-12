import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from "typeorm";
import { Champagne } from "./Champagne";
import { ImportBatch } from "./ImportBatch";

@Entity({ name: "import_items" })
export class ImportItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "int" })
  quantity!: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  unitCost!: string;

  @ManyToOne(() => Champagne, (champagne) => champagne.importItems, { eager: true })
  champagne!: Champagne;

  @ManyToOne(() => ImportBatch, (batch) => batch.items, { onDelete: "CASCADE" })
  importBatch!: ImportBatch;

  @CreateDateColumn()
  createdAt!: Date;
}

