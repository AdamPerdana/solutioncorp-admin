import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

// ngubah jadi hash
export function hashPassword(password: string) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

// cocokin
export function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}