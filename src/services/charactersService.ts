import { randomUUID } from "node:crypto";

import {
  type Character,
  type CharacterFilters,
  type CharacterInput,
  type CharacterPatch,
  type CharacterStatus,
  type CharactersStats,
  characters,
} from "../data/characters";

function findCharacterIndex(id: string): number {
  return characters.findIndex((character) => character.id === id);
}

export function list(filters?: CharacterFilters): Character[] {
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

export function getStats(): CharactersStats {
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

export function getById(id: string): Character | null {
  const index = findCharacterIndex(id);
  return characters[index] ?? null;
}

export function create(input: CharacterInput): Character {
  const created = { ...input, id: randomUUID() };
  characters.push(created);
  return created;
}

export function replace(id: string, input: CharacterInput): Character | null {
  const index = findCharacterIndex(id);

  if (index === -1) {
    return null;
  }

  const replaced = { ...input, id };
  characters[index] = replaced;
  return replaced;
}

export function patch(id: string, patchData: CharacterPatch): Character | null {
  const index = findCharacterIndex(id);
  const current = characters[index];

  if (current === undefined) {
    return null;
  }

  const patched = { ...current, ...patchData, id };
  characters[index] = patched;
  return patched;
}

export function remove(id: string): boolean {
  const index = findCharacterIndex(id);
  if (index === -1) {
    return false;
  }
  characters.splice(index, 1);
  return true;
}
