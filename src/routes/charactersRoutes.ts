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
  validateIdParam,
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
  .get(validateIdParam, getCharacterHandler)
  .put(validateIdParam, validateCharacterBody, replaceCharacterHandler)
  .patch(validateIdParam, validateCharacterPatchBody, patchCharacterHandler)
  .delete(validateIdParam, removeCharacterHandler)
  .all(methodNotAllowedHandler);

export default router;
