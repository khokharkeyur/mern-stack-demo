import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { HttpError } from "./lib/http-error.js";
import { productRouter } from "./modules/product/product.routes.js";
import { userRouter } from "./modules/user/user.routes.js";

export const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: env.clientOrigin }));
app.use(express.json({ limit: "16kb" }));
app.use("/api/users", userRouter);
app.use("/api/products", productRouter);
app.use((req, res) => res.status(404).json({ message: "Route not found." }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof HttpError) return res.status(error.status).json({ message: error.message });
  if (error.code === 11000 && error.keyPattern?.email) {
    return res.status(409).json({ message: "An account with this email already exists." });
  }
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body must contain valid JSON." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ message: "Request body is too large." });
  }
  console.error(error);
  res.status(500).json({ message: "An unexpected server error occurred." });
});
