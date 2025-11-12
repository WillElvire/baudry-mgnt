import "reflect-metadata";
import "dotenv/config";
import app from "./app";
import { AppDataSource } from "./config/data-source";

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

const startServer = async () => {
  try {
    await AppDataSource.initialize();
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`🚀 API Champagne Manager ready on port ${PORT}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Failed to initialize data source:", error);
    process.exit(1);
  }
};

void startServer();

