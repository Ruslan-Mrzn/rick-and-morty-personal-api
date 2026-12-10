import type { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";

import { parseCharacterFilters } from "@/lib/validate";

export const parseFilters: RequestHandler = (req, res, next) => {
  const filters = parseCharacterFilters(req.query);

  if (filters === null) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ error: "Invalid query parameters" });
    return;
  }

  req.filters = filters;
  next();
};
