import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { SaleItem } from "./SaleItem";
import { Client } from "./Client";

@Entity({ name: "sales" })
export class Sale {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "datetime", default: () => "CURRENT_TIMESTAMP" })
  date!: Date;

  @Column({ type: "varchar", length: 255 })
  clientName!: string;

  @ManyToOne(() => Client, (client) => client.sales, { nullable: true, eager: true, onDelete: "SET NULL" })
  @JoinColumn({ name: "clientId" })
  client!: Client | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  clientEmail!: string | null;

  @Column({ type: "varchar", length: 50, nullable: true })
  clientPhone!: string | null;

  @Column({ type: "decimal", precision: 12, scale: 2 })
  totalAmount!: string;

  @Column({ type: "decimal", precision: 12, scale: 2, default: 0 })
  totalCost!: string;

  @Column({ type: "text", nullable: true })
  notes!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToMany(() => SaleItem, (item) => item.sale, { cascade: true })
  items!: SaleItem[];
}

