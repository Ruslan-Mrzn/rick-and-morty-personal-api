import { Router } from "express";

import { methodNotAllowed } from "@/controllers/errorsController";
import { getHealth } from "@/controllers/healthController";

const router = Router();

router.route("/").get(getHealth).all(methodNotAllowed);

export default router;
