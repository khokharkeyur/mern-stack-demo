import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import { HttpError } from "../lib/http-error.js";
import { User } from "../modules/user/user.model.js";

export async function authenticate(req, res, next) {
  const match = /^Bearer\s+(\S+)$/i.exec(req.get("Authorization") ?? "");
  if (!match) {
    throw new HttpError(401, "A bearer token is required.");
  }

  let subject;
  try {
    subject = jwt.verify(match[1], env.jwtSecret, { algorithms: ["HS256"] }).sub;
  } catch {
    throw new HttpError(401, "The token is invalid or expired.");
  }
  if (!mongoose.isObjectIdOrHexString(subject)) {
    throw new HttpError(401, "The token is invalid.");
  }

  req.user = await User.findById(subject);
  if (!req.user) {
    throw new HttpError(401, "The user no longer exists.");
  }
  next();
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      throw new HttpError(401, "Authentication is required.");
    }
    if (!roles.includes(req.user.role)) {
      throw new HttpError(403, "You do not have permission to perform this action.");
    }
    next();
  };
}
