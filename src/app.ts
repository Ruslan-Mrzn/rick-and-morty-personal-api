import express from "express";

import { errorHandler } from "@/middlewares/errorHandler";
import { notFoundHandler } from "@/middlewares/notFoundHandler";
import { requestLogger } from "@/middlewares/requestLogger";
import charactersRouter from "@/routes/charactersRoutes";
import healthRouter from "@/routes/healthRoutes";

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(requestLogger);

  app.use("/health", healthRouter);
  app.use("/characters", charactersRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
