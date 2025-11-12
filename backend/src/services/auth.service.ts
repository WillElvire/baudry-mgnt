import { AppDataSource } from "../config/data-source";
import { hashPassword, comparePassword } from "../utils/password";
import { signToken, type TokenPayload } from "../utils/jwt";
import type { LoginInput, RegisterInput } from "../models/auth.model";
import { HttpError } from "../middlewares/error.middleware";
import { User, UserRole } from "../entities/User";

export class AuthService {
  static async register(payload: RegisterInput) {
    const userRepository = AppDataSource.getRepository(User);
    const existing = await userRepository.findOne({ where: { email: payload.email } });
    if (existing) {
      throw new HttpError(409, "Email already registered");
    }

    const hashed = await hashPassword(payload.password);
    const user = userRepository.create({
      email: payload.email,
      password: hashed,
      firstName: payload.firstName,
      lastName: payload.lastName,
      role: (payload.role ?? UserRole.EMPLOYEE) as UserRole,
    });

    const saved = await userRepository.save(user);

    const { password, ...safeUser } = saved;
    return safeUser;
  }

  static async login(credentials: LoginInput) {
    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOne({ where: { email: credentials.email } });

    if (!user) {
      throw new HttpError(401, "Invalid credentials");
    }

    const isValid = await comparePassword(credentials.password, user.password);
    if (!isValid) {
      throw new HttpError(401, "Invalid credentials");
    }

    const payload: TokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    const token = signToken(payload);

    const { password, ...safeUser } = user;

    return {
      token,
      user: safeUser,
    };
  }
}

