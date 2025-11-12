import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { ImportItem } from "./ImportItem";
import { Supplier } from "./Supplier";

@Entity({ name: "import_batches" })
export class ImportBatch {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Supplier, (supplier) => supplier.batches, { eager: true, nullable: true, onDelete: "SET NULL" })
  @JoinColumn({ name: "supplierId" })
  supplier!: Supplier | null;

  @Column({ nullable: true, type: "varchar", length: 255 })
  invoiceRef!: string | null;

  @Column({ type: "datetime", default: () => "CURRENT_TIMESTAMP" })
  importDate!: Date;

  @Column({ type: "decimal", precision: 12, scale: 2 })
  totalCost!: string;

  @Column({ type: "text", nullable: true })
  notes!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToMany(() => ImportItem, (item) => item.importBatch, { cascade: true })
  items!: ImportItem[];
}

