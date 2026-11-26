const { PORT = "5000", MONGODB_URI, CLIENT_ORIGIN, JWT_SECRET } = process.env;
const port = Number(PORT);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}
if (!/^mongodb(\+srv)?:\/\//.test(MONGODB_URI ?? "")) {
  throw new Error("Set MONGODB_URI to a MongoDB connection string.");
}
if (!CLIENT_ORIGIN || !/^https?:\/\/[^/]+$/.test(CLIENT_ORIGIN)) {
  throw new Error("Set CLIENT_ORIGIN to the frontend origin without a trailing slash.");
}
if (!JWT_SECRET || JWT_SECRET.length < 32 || JWT_SECRET.startsWith("replace-with-")) {
  throw new Error("Set JWT_SECRET to a generated secret of at least 32 characters.");
}

export const env = { port, mongoUri: MONGODB_URI, clientOrigin: CLIENT_ORIGIN, jwtSecret: JWT_SECRET };
