import express from "express";
import type { Request } from "express";
import cors from "cors";
import path from "path";
import helmet from "helmet";
import morgan from "morgan";

import authRoutes from "./routes/auth.routes";
import stockRoutes from "./routes/stock.routes";
import importRoutes from "./routes/import.routes";
import salesRoutes from "./routes/sales.routes";
import reportRoutes from "./routes/report.routes";
import supplierRoutes from "./routes/suppliers.routes";
import clientRoutes from "./routes/clients.routes";
import { notFoundHandler, errorHandler } from "./middlewares/error.middleware";

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(helmet());
morgan.token("user", (req) => {
  const request = req as Request;
  return request.user ? `${request.user.id}:${request.user.email}` : "anonymous";
});
app.use(morgan(":method :url :status :res[content-length] - :response-time ms :user"));

const uploadsDir = path.resolve(__dirname, "../uploads");
app.use("/uploads", express.static(uploadsDir));

app.use("/api/auth", authRoutes);
app.use("/api/stock", stockRoutes);
app.use("/api/imports", importRoutes);
app.use("/api/sales", salesRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/clients", clientRoutes);

app.use(notFoundHandler);
app.use(errorHandler);
export default app;
