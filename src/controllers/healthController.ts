import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

export function getHealthHandler(_req: Request, res: Response) {
  res.status(StatusCodes.OK).json({ ok: true });
}
