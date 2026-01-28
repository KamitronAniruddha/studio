import jwt from "jsonwebtoken";
import { JWT_SECRET } from "@/lib/secrets";

export function signToken(userId: string) {
  return jwt.sign(
      { userId },
      JWT_SECRET,
      { expiresIn: "7d" }
  );
}
