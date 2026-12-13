import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import {
  createCharacter,
  getCharacterById,
  getCharactersStats,
  listCharacters,
  patchCharacter,
  removeCharacter,
  replaceCharacter,
} from "@/services";

export function listCharactersHandler(req: Request, res: Response) {
  const characters = listCharacters(req.filters);
  res.status(StatusCodes.OK).json(characters);
}

export function getCharactersStatsHandler(_req: Request, res: Response) {
  const stats = getCharactersStats();
  res.status(StatusCodes.OK).json(stats);
}

export function getCharacterHandler(
  req: Request<{ id: string }>,
  res: Response,
) {
  const character = getCharacterById(req.params.id);
  res.status(StatusCodes.OK).json(character);
}

export function createCharacterHandler(req: Request, res: Response) {
  const created = createCharacter(req.characterInput);
  res.status(StatusCodes.CREATED).json(created);
}

export function replaceCharacterHandler(
  req: Request<{ id: string }>,
  res: Response,
) {
  const replaced = replaceCharacter(req.params.id, req.characterInput);
  res.status(StatusCodes.OK).json(replaced);
}

export function patchCharacterHandler(
  req: Request<{ id: string }>,
  res: Response,
) {
  const patched = patchCharacter(req.params.id, req.characterPatch);
  res.status(StatusCodes.OK).json(patched);
}

export function removeCharacterHandler(
  req: Request<{ id: string }>,
  res: Response,
) {
  removeCharacter(req.params.id);
  res.status(StatusCodes.NO_CONTENT).end();
}
