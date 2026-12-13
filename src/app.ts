import express from "express";

import { errorHandler, notFoundHandler, requestLogger } from "@/middlewares";
import { charactersRouter, healthRouter } from "@/routes";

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
