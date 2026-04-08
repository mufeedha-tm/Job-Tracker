import { Router } from "express";
import { parseJobDescriptionController } from "../controllers/ai.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

export const aiRouter = Router();

aiRouter.use(requireAuth);
aiRouter.post("/parse", parseJobDescriptionController);
