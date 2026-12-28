export type CharacterStatus = "alive" | "dead" | "unknown";

export type CharacterGender = "male" | "female" | "genderless" | "unknown";

export type CharacterSpecies = string;

export type Character = {
  id: string;
  name: string;
  status: CharacterStatus;
  species: CharacterSpecies;
  location: string;
  gender: CharacterGender;
  age: number;
};

export type CharacterFilters = {
  status?: CharacterStatus;
  species?: CharacterSpecies;
};

export type CharactersStats = {
  total: number;
  byStatus: Record<CharacterStatus, number>;
};

export type CharacterInput = Omit<Character, "id">;

export type CharacterPatch = Partial<CharacterInput>;
