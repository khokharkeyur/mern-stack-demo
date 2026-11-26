import mongoose from "mongoose";
import { app } from "./app.js";
import { env } from "./config/env.js";
import { User } from "./modules/user/user.model.js";

try {
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 5000 });
  await User.init();
  app.listen(env.port, () => console.log(`API listening on http://localhost:${env.port}`))
    .on("error", async (error) => {
      console.error("Could not start the API:", error.message);
      await mongoose.disconnect();
      process.exitCode = 1;
    });
} catch (error) {
  console.error("Could not initialize MongoDB:", error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
}
