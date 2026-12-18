import { randomUUID } from "node:crypto";
import { StatusCodes } from "http-status-codes";

import {
  type Character,
  type CharacterFilters,
  type CharacterInput,
  type CharacterPatch,
  type CharacterStatus,
  type CharactersStats,
  characters,
} from "@/data";
import { HttpError } from "@/lib";

function findCharacter(id: string): Character | undefined {
  return characters.find((character) => character.id === id);
}

export function listCharacters(filters?: CharacterFilters): Character[] {
  const status = filters?.status;
  const species = filters?.species;

  return characters.filter((character) => {
    if (status !== undefined && character.status !== status) {
      return false;
    }

    if (species !== undefined && character.species.toLowerCase() !== species) {
      return false;
    }

    return true;
  });
}

export function getCharactersStats(): CharactersStats {
  const byStatus: Record<CharacterStatus, number> = {
    alive: 0,
    dead: 0,
    unknown: 0,
  };

  for (const character of characters) {
    byStatus[character.status] += 1;
  }

  return { total: characters.length, byStatus };
}

export function getCharacterById(id: string): Character {
  const character = findCharacter(id);

  if (character === undefined) {
    throw new HttpError(StatusCodes.NOT_FOUND, "Character not found");
  }

  return character;
}

export function createCharacter(input: CharacterInput): Character {
  const created = { ...input, id: randomUUID() };
  characters.push(created);
  return created;
}

export function replaceCharacter(id: string, input: CharacterInput): Character {
  const current = findCharacter(id);

  if (current === undefined) {
    throw new HttpError(StatusCodes.NOT_FOUND, "Character not found");
  }

  const replaced = { ...input, id };
  characters[characters.indexOf(current)] = replaced;
  return replaced;
}

export function patchCharacter(
  id: string,
  patchData: CharacterPatch,
): Character {
  const current = findCharacter(id);

  if (current === undefined) {
    throw new HttpError(StatusCodes.NOT_FOUND, "Character not found");
  }

  const patched = { ...current, ...patchData, id };
  characters[characters.indexOf(current)] = patched;
  return patched;
}

export function removeCharacter(id: string): void {
  const current = findCharacter(id);

  if (current === undefined) {
    throw new HttpError(StatusCodes.NOT_FOUND, "Character not found");
  }

  characters.splice(characters.indexOf(current), 1);
}
