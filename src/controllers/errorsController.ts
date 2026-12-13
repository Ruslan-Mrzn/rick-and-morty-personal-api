import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
export function methodNotAllowedHandler(_req: Request, res: Response) {
  res
    .status(StatusCodes.METHOD_NOT_ALLOWED)
    .json({ error: "Method not allowed" });
}
