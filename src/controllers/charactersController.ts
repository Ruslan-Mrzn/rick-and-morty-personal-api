import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import { parseCharacterInput, parseCharacterPatch } from "@/lib/validate";
import * as charactersService from "@/services/charactersService";

export function listCharacters(req: Request, res: Response): void {
  const characters = charactersService.list(req.filters);
  res.status(StatusCodes.OK).json(characters);
}

export function getCharacterStats(_req: Request, res: Response): void {
  const stats = charactersService.getStats();
  res.status(StatusCodes.OK).json(stats);
}

export function getCharacter(
  req: Request<{ id: string }>,
  res: Response,
): void {
  const character = charactersService.getById(req.params.id);

  if (character === null) {
    res.status(StatusCodes.NOT_FOUND).json({ error: "Character not found" });
    return;
  }

  res.status(StatusCodes.OK).json(character);
}

export function createCharacter(req: Request, res: Response): void {
  if (req.body === undefined) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ error: "Request body is required" });
    return;
  }

  const body: unknown = req.body;
  const input = parseCharacterInput(body);

  if (input === null) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ error: "Invalid character data" });
    return;
  }
  const created = charactersService.create(input);
  res.status(StatusCodes.CREATED).json(created);
}

export function replaceCharacter(
  req: Request<{ id: string }>,
  res: Response,
): void {
  if (req.body === undefined) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ error: "Request body is required" });
    return;
  }

  const body: unknown = req.body;
  const input = parseCharacterInput(body);

  if (input === null) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ error: "Invalid character data" });
    return;
  }

  const replaced = charactersService.replace(req.params.id, input);

  if (replaced === null) {
    res.status(StatusCodes.NOT_FOUND).json({ error: "Character not found" });
    return;
  }

  res.status(StatusCodes.OK).json(replaced);
}

export function patchCharacter(
  req: Request<{ id: string }>,
  res: Response,
): void {
  if (req.body === undefined) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ error: "Request body is required" });
    return;
  }

  const body: unknown = req.body;
  const patch = parseCharacterPatch(body);

  if (patch === null) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: "Invalid patch data" });
    return;
  }

  const patched = charactersService.patch(req.params.id, patch);

  if (patched === null) {
    res.status(StatusCodes.NOT_FOUND).json({ error: "Character not found" });
    return;
  }

  res.status(StatusCodes.OK).json(patched);
}

export function removeCharacter(
  req: Request<{ id: string }>,
  res: Response,
): void {
  const removed = charactersService.remove(req.params.id);

  if (!removed) {
    res.status(StatusCodes.NOT_FOUND).json({ error: "Character not found" });
    return;
  }

  res.status(StatusCodes.NO_CONTENT).end();
}
