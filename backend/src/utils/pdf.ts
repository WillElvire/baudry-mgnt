import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";
import type { Champagne } from "../entities/Champagne";
import type { Sale } from "../entities/Sale";
import type { SaleItem } from "../entities/SaleItem";

export type SaleWithItems = Sale & {
  items: (SaleItem & { champagne: Champagne })[];
};

const formatCurrency = (value: any) => {
  const numberValue = typeof value === "number" ? value : Number(value ?? 0);
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XOF",
    minimumFractionDigits: 0,
  }).format(numberValue);
};

export const generateInvoicePdf = async (sale: SaleWithItems) => {
  const doc = new PDFDocument({ margin: 50 });

  const chunks: Buffer[] = [];
  return await new Promise<Buffer>((resolve, reject) => {
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const logoPath = process.env.PDF_LOGO_PATH ? path.resolve(process.cwd(), process.env.PDF_LOGO_PATH) : undefined;
    if (logoPath && fs.existsSync(logoPath)) {
      doc.image(logoPath, 50, 45, { width: 120 });
    }

    doc.fontSize(20).text("Facture", { align: "right" });
    doc.moveDown();

    doc
      .fontSize(12)
      .text(`Client : ${sale.clientName}`)
      .text(`Date : ${sale.date.toLocaleDateString("fr-FR")}`)
      .text(`Total : ${formatCurrency(sale.totalAmount)}`);

    doc.moveDown();
    doc.fontSize(12).text("Détails de la vente:");
    doc.moveDown();

    const tableTop = doc.y;
    const itemX = 50;
    const qtyX = 280;
    const priceX = 350;
    const totalX = 430;

    doc.font("Helvetica-Bold");
    doc.text("Produit", itemX, tableTop);
    doc.text("Qté", qtyX, tableTop);
    doc.text("Prix", priceX, tableTop);
    doc.text("Total", totalX, tableTop);
    doc.moveDown();
    doc.font("Helvetica");

    sale.items.forEach((item) => {
      const total = Number(item.unitPrice) * item.quantity;
      doc.text(`${item.champagne.name} ${item.champagne.vintage ?? ""}`.trim(), itemX);
      doc.text(item.quantity.toString(), qtyX);
      doc.text(formatCurrency(item.unitPrice), priceX);
      doc.text(formatCurrency(total), totalX);
      doc.moveDown();
    });

    doc.moveDown();
    doc.font("Helvetica-Bold").text(`Total facture : ${formatCurrency(sale.totalAmount)}`, { align: "right" });

    doc.end();
  });
};
