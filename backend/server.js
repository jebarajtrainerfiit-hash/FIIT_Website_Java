import dotenv from "dotenv";
import { connectDatabase } from "./config/db.js";

dotenv.config();

const port = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    const mongoUri =
      process.env.MONGODB_STANDARD_URI ||
      process.env.MONGODB_URI ||
      process.env.MONGO_URI;
    await connectDatabase(mongoUri);

    const { default: app } = await import("./app.js");

    app.listen(port, () => {
      console.log(`FIIT Jobs API listening on http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Unable to start the FIIT Jobs API:", error.message);
    process.exit(1);
  }
}

startServer();
