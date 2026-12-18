import { Router } from "express";

import { getHealthHandler, methodNotAllowedHandler } from "@/controllers";

const router = Router();

router.route("/").get(getHealthHandler).all(methodNotAllowedHandler);

export default router;
