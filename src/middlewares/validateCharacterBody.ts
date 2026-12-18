import type { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";

import { parseCharacterInput } from "@/lib";

export const validateCharacterBody: RequestHandler = (req, res, next) => {
  if (req.body === undefined) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ error: "Request body is required" });
    return;
  }

  const input = parseCharacterInput(req.body);

  if (input === null) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ error: "Invalid character data" });
    return;
  }

  req.characterInput = input;
  next();
};
