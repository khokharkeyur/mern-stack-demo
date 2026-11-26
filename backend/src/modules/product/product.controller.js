import mongoose from "mongoose";
import { HttpError } from "../../lib/http-error.js";
import { Product } from "./product.model.js";

function productId(req) {
  const { id } = req.params;
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new HttpError(400, "Invalid product ID.");
  }
  return id;
}

function readProduct(body) {
  const { name, description = "", price, stock } = body ?? {};
  if (typeof name !== "string" || !name.trim() || name.trim().length > 120) {
    throw new HttpError(400, "Product name must be between 1 and 120 characters.");
  }
  if (typeof description !== "string" || description.trim().length > 2000) {
    throw new HttpError(400, "Description must be at most 2,000 characters.");
  }
  if (!Number.isFinite(price) || price < 0) {
    throw new HttpError(400, "Price must be a nonnegative number.");
  }
  if (!Number.isSafeInteger(stock) || stock < 0) {
    throw new HttpError(400, "Stock must be a nonnegative whole number.");
  }
  return { name: name.trim(), description: description.trim(), price, stock };
}

function requireProduct(product) {
  if (!product) {
    throw new HttpError(404, "Product not found.");
  }
  return product;
}

export async function listProducts(req, res) {
  const products = await Product.find().sort({ createdAt: -1, _id: -1 });
  res.json({ products });
}

export async function getProduct(req, res) {
  const product = requireProduct(await Product.findById(productId(req)));
  res.json({ product });
}

export async function createProduct(req, res) {
  const product = await Product.create(readProduct(req.body));
  res.status(201).json({ product });
}

export async function updateProduct(req, res) {
  const product = requireProduct(await Product.findByIdAndUpdate(
    productId(req),
    { $set: readProduct(req.body) },
    { returnDocument: "after", runValidators: true },
  ));
  res.json({ product });
}

export async function deleteProduct(req, res) {
  requireProduct(await Product.findByIdAndDelete(productId(req)));
  res.status(204).end();
}
