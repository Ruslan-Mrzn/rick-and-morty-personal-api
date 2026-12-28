// Augments Express's own Request type with data parsed by our middlewares.
// Not a declaration of the express package itself.
// `characterInput` / `characterPatch` are required because the handlers reading
// them are always mounted after validateCharacterBody / validateCharacterPatchBody.
import type { CharacterFilters, CharacterInput, CharacterPatch } from "@/types";

declare global {
  namespace Express {
    interface Request {
      filters?: CharacterFilters;
      characterInput: CharacterInput;
      characterPatch: CharacterPatch;
    }
  }
}
