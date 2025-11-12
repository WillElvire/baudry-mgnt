import jwt from "jsonwebtoken";
import type { UserRole } from "../entities/User";

const getSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not defined");
  }
  return secret;
};

export interface TokenPayload {
  id: number;
  email: string;
  role: UserRole;
}

export const signToken = (payload: TokenPayload, expiresIn = "12h") => {
  return jwt.sign(payload, getSecret(), { expiresIn });
};
