import { pool } from "@/lib";
import type {
  Character,
  CharacterFilters,
  CharacterGender,
  CharacterInput,
  CharacterPatch,
  CharacterStatus,
} from "@/types";

export type CharacterStatusCount = {
  status: CharacterStatus;
  count: number;
};

const COLUMNS = "id, name, status, species, location, gender, age";

type CharacterRow = {
  id: string;
  name: string;
  status: CharacterStatus;
  species: string;
  location: string;
  gender: CharacterGender;
  age: number;
};

function toCharacter(row: CharacterRow): Character {
  return { ...row };
}

export async function findAllCharacters(
  filters: CharacterFilters = {},
): Promise<Character[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters.status !== undefined) {
    params.push(filters.status);
    conditions.push(`status = $${params.length}`);
  }

  if (filters.species !== undefined) {
    params.push(`%${filters.species}%`);
    conditions.push(`species ILIKE $${params.length}`);
  }

  const where =
    conditions.length > 0 ? ` WHERE ${conditions.join(" AND ")}` : "";

  const sql = `SELECT ${COLUMNS} FROM characters${where} ORDER BY name`;

  const { rows } = await pool.query<CharacterRow>(sql, params);

  return rows.map(toCharacter);
}

export async function countAllCharacters(): Promise<number> {
  const { rows } = await pool.query<{ count: number }>(
    "SELECT COUNT(*)::int AS count FROM characters",
  );

  return rows[0]?.count ?? 0;
}

export async function countCharactersByStatus(): Promise<
  CharacterStatusCount[]
> {
  const { rows } = await pool.query<CharacterStatusCount>(
    "SELECT status, COUNT(*)::int AS count FROM characters GROUP BY status",
  );

  return rows;
}

export async function findCharacterById(id: string): Promise<Character | null> {
  const { rows } = await pool.query<CharacterRow>(
    `SELECT ${COLUMNS} FROM characters WHERE id = $1`,
    [id],
  );

  return rows[0] ? toCharacter(rows[0]) : null;
}

export async function insertCharacter(
  input: CharacterInput,
): Promise<Character> {
  const sql = `
    INSERT INTO characters (name, status, species, location, gender, age)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING ${COLUMNS}
  `;

  const { rows } = await pool.query<CharacterRow>(sql, [
    input.name,
    input.status,
    input.species,
    input.location,
    input.gender,
    input.age,
  ]);

  const row = rows[0];

  if (!row) {
    throw new Error("INSERT into characters returned no row");
  }

  return toCharacter(row);
}

export async function updateCharacterById(
  id: string,
  data: CharacterInput | CharacterPatch,
): Promise<Character | null> {
  const fields = Object.keys(data) as (keyof CharacterInput)[];

  if (fields.length === 0) {
    return findCharacterById(id);
  }

  const params: unknown[] = [id];
  const set = fields.map((field) => {
    params.push(data[field]);
    return `${field} = $${params.length}`;
  });

  const sql = `
    UPDATE characters
    SET ${set.join(", ")}
    WHERE id = $1
    RETURNING ${COLUMNS}
  `;

  const { rows } = await pool.query<CharacterRow>(sql, params);

  return rows[0] ? toCharacter(rows[0]) : null;
}

export async function deleteCharacterById(id: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    "DELETE FROM characters WHERE id = $1",
    [id],
  );

  return (rowCount ?? 0) > 0;
}
