import type { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const validateIdParam: RequestHandler = (req, res, next) => {
  const id = req.params.id;

  if (typeof id !== "string" || !UUID_PATTERN.test(id)) {
    res.status(StatusCodes.NOT_FOUND).json({ error: "Character not found" });
    return;
  }

  next();
};
