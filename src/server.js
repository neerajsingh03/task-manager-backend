import dotenv from "dotenv";
import http from 'http';
import app from "./app.js";
import connectDB from "./config/db.js";
import { initSocket } from './config/socket.js';
import { connectRedis } from './config/redis.js';
dotenv.config();

const PORT = process.env.PORT || 5000;
// Create HTTP server
const server = http.createServer(app);
// Initialize Socket.io
initSocket(server);
const startServer = async () => {
  try {
    await connectDB();
    await connectRedis();
    server.listen(PORT, () => {
      console.log(`Server running on port http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
