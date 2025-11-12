import "reflect-metadata";
import "dotenv/config";
import { AppDataSource } from "../config/data-source";
import { User, UserRole } from "../entities/User";
import { hashPassword } from "../utils/password";

const seedAdmin = async () => {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@example.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "admin1234";

  const userRepository = AppDataSource.getRepository(User);
  const existing = await userRepository.findOne({ where: { email: adminEmail } });

  if (existing) {
    // eslint-disable-next-line no-console
    console.log(`Admin user already exists: ${existing.email}`);
    return;
  }

  const hashed = await hashPassword(adminPassword);

  const user = userRepository.create({
    email: adminEmail,
    password: hashed,
    firstName: "Admin",
    lastName: "User",
    role: UserRole.ADMIN,
  });

  await userRepository.save(user);
  // eslint-disable-next-line no-console
  console.log(`Seeded admin user: ${user.email}`);
};

AppDataSource.initialize()
  .then(async () => {
    await seedAdmin();
  })
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error("Seeding failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  });

