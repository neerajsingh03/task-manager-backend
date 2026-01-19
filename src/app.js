import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import routes from "./routes/index.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import { swaggerDocs } from "./config/swagger.js";
const app = express();

/* -------------------- Global Middlewares -------------------- */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));

/* -------------------- Health Check -------------------- */
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is running",
  });
});
/* -------------------- Routes (attach later) -------------------- */
app.use("/api", routes);
/* -------------------- Swagger Docs -------------------- */
swaggerDocs(app);

/* -------------------- Global Error Handler -------------------- */
app.use(errorHandler);

export default app;
