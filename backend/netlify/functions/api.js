const mongoose = require("mongoose");
const serverless = require("serverless-http" );
const app = require("../../app");

let connectionPromise;
const ensureDatabase = async () => {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is not configured.");
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
      .then(() => undefined)
      .catch((error) => {
        connectionPromise = undefined;
        throw error;
      });
  }
  await connectionPromise;
};

const expressHandler = serverless(app);
exports.handler = async (event, context) => {
  if (context && "callbackWaitsForEmptyEventLoop" in context) context.callbackWaitsForEmptyEventLoop = false;
  try {
    await ensureDatabase();
    return await expressHandler(event, context);
  } catch (error) {
    console.error("Netlify API request failed:", error.message);
    return {
      statusCode: 503,
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ message: "API or database is temporarily unavailable." }),
    };
  }
};