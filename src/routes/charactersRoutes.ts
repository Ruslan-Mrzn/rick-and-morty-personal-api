import { Router } from "express";

import {
  createCharacter,
  getCharacter,
  getCharacterStats,
  listCharacters,
  patchCharacter,
  removeCharacter,
  replaceCharacter,
} from "@/controllers/charactersController";
import { methodNotAllowed } from "@/controllers/errorsController";
import { parseFilters } from "@/middlewares/parseFilters";

const router = Router();

router
  .route("/")
  .get(parseFilters, listCharacters)
  .post(createCharacter)
  .all(methodNotAllowed);

router.route("/stats").get(getCharacterStats).all(methodNotAllowed);

router
  .route("/:id")
  .get(getCharacter)
  .put(replaceCharacter)
  .patch(patchCharacter)
  .delete(removeCharacter)
  .all(methodNotAllowed);

export default router;
