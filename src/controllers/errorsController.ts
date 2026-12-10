import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
export function methodNotAllowed(_req: Request, res: Response): void {
  res
    .status(StatusCodes.METHOD_NOT_ALLOWED)
    .json({ error: "Method not allowed" });
}
