import { Router } from "express";

import {
  createCharacterHandler,
  getCharacterHandler,
  getCharactersStatsHandler,
  listCharactersHandler,
  methodNotAllowedHandler,
  patchCharacterHandler,
  removeCharacterHandler,
  replaceCharacterHandler,
} from "@/controllers";
import {
  parseFilters,
  validateCharacterBody,
  validateCharacterPatchBody,
} from "@/middlewares";

const router = Router();

router
  .route("/")
  .get(parseFilters, listCharactersHandler)
  .post(validateCharacterBody, createCharacterHandler)
  .all(methodNotAllowedHandler);

router
  .route("/stats")
  .get(getCharactersStatsHandler)
  .all(methodNotAllowedHandler);

router
  .route("/:id")
  .get(getCharacterHandler)
  .put(validateCharacterBody, replaceCharacterHandler)
  .patch(validateCharacterPatchBody, patchCharacterHandler)
  .delete(removeCharacterHandler)
  .all(methodNotAllowedHandler);

export default router;
