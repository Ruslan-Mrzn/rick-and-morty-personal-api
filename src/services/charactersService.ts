import { StatusCodes } from "http-status-codes";

import { HttpError } from "@/lib";
import {
  countAllCharacters,
  countCharactersByStatus,
  deleteCharacterById,
  findAllCharacters,
  findCharacterById,
  insertCharacter,
  updateCharacterById,
} from "@/repositories";
import type {
  Character,
  CharacterFilters,
  CharacterInput,
  CharacterPatch,
  CharacterStatus,
  CharactersStats,
} from "@/types";

function characterNotFound(): HttpError {
  return new HttpError(StatusCodes.NOT_FOUND, "Character not found");
}

export async function listCharacters(
  filters?: CharacterFilters,
): Promise<Character[]> {
  return findAllCharacters(filters);
}

export async function getCharactersStats(): Promise<CharactersStats> {
  const [total, counts] = await Promise.all([
    countAllCharacters(),
    countCharactersByStatus(),
  ]);

  const byStatus: Record<CharacterStatus, number> = {
    alive: 0,
    dead: 0,
    unknown: 0,
  };

  for (const { status, count } of counts) {
    byStatus[status] = count;
  }

  return { total, byStatus };
}

export async function getCharacterById(id: string): Promise<Character> {
  const character = await findCharacterById(id);

  if (character === null) {
    throw characterNotFound();
  }

  return character;
}

export async function createCharacter(
  input: CharacterInput,
): Promise<Character> {
  return insertCharacter(input);
}

export async function replaceCharacter(
  id: string,
  input: CharacterInput,
): Promise<Character> {
  const replaced = await updateCharacterById(id, input);

  if (replaced === null) {
    throw characterNotFound();
  }

  return replaced;
}

export async function patchCharacter(
  id: string,
  patch: CharacterPatch,
): Promise<Character> {
  const patched = await updateCharacterById(id, patch);

  if (patched === null) {
    throw characterNotFound();
  }

  return patched;
}

export async function removeCharacter(id: string): Promise<void> {
  const deleted = await deleteCharacterById(id);

  if (!deleted) {
    throw characterNotFound();
  }
}
