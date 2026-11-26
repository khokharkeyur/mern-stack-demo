import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const deriveKey = promisify(scrypt);
const keyLength = 64;

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const key = await deriveKey(password, salt, keyLength);
  return `${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(password, hash) {
  const [salt, stored] = hash.split(":");
  const key = await deriveKey(password, salt, keyLength);
  const expected = Buffer.from(stored, "hex");
  return expected.length === key.length && timingSafeEqual(expected, key);
}
