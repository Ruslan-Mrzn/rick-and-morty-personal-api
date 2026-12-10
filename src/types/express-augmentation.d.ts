// Augments Express's own Request type with our parsed query filters.
// Not a declaration of the express package itself.
import type { CharacterFilters } from "@/data/characters";

declare global {
  namespace Express {
    interface Request {
      filters?: CharacterFilters;
    }
  }
}
