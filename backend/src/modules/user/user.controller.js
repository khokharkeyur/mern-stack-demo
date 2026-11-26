import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { HttpError } from "../../lib/http-error.js";
import { hashPassword, verifyPassword } from "../../lib/password.js";
import { User } from "./user.model.js";

function readCredentials(body) {
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = body?.password;

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, "Enter a valid email address.");
  }
  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    throw new HttpError(400, "Password must be between 8 and 128 characters.");
  }

  return { email, password };
}

export async function register(req, res) {
  const { email, password } = readCredentials(req.body);
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  if (!name || name.length > 100) {
    throw new HttpError(400, "Name must be between 1 and 100 characters.");
  }

  const passwordHash = await hashPassword(password);
  const user = await User.create({ name, email, passwordHash });
  res.status(201).json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}

export async function login(req, res) {
  const { email, password } = readCredentials(req.body);
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new HttpError(401, "Invalid email or password.");
  }

  const token = jwt.sign({}, env.jwtSecret, {
    algorithm: "HS256",
    subject: user.id,
    expiresIn: "1h",
  });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}
