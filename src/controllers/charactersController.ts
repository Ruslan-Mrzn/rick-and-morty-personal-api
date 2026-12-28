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

export async function listCharactersHandler(req: Request, res: Response) {
  const characters = await listCharacters(req.filters);
  res.status(StatusCodes.OK).json(characters);
}

export async function getCharactersStatsHandler(_req: Request, res: Response) {
  const stats = await getCharactersStats();
  res.status(StatusCodes.OK).json(stats);
}

export async function getCharacterHandler(
  req: Request<{ id: string }>,
  res: Response,
) {
  const character = await getCharacterById(req.params.id);
  res.status(StatusCodes.OK).json(character);
}

export async function createCharacterHandler(req: Request, res: Response) {
  const created = await createCharacter(req.characterInput);
  res.status(StatusCodes.CREATED).json(created);
}

export async function replaceCharacterHandler(
  req: Request<{ id: string }>,
  res: Response,
) {
  const replaced = await replaceCharacter(req.params.id, req.characterInput);
  res.status(StatusCodes.OK).json(replaced);
}

export async function patchCharacterHandler(
  req: Request<{ id: string }>,
  res: Response,
) {
  const patched = await patchCharacter(req.params.id, req.characterPatch);
  res.status(StatusCodes.OK).json(patched);
}

export async function removeCharacterHandler(
  req: Request<{ id: string }>,
  res: Response,
) {
  await removeCharacter(req.params.id);
  res.status(StatusCodes.NO_CONTENT).end();
}
