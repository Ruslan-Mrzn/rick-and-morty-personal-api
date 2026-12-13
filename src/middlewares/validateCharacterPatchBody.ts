import type { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";

import { parseCharacterPatch } from "@/lib";

export const validateCharacterPatchBody: RequestHandler = (req, res, next) => {
  if (req.body === undefined) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ error: "Request body is required" });
    return;
  }

  const patch = parseCharacterPatch(req.body);

  if (patch === null) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: "Invalid patch data" });
    return;
  }

  req.characterPatch = patch;
  next();
};
