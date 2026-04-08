import { Router } from "express";
import {
  createApplication,
  deleteApplication,
  listApplications,
  updateApplication,
  updateApplicationStatus
} from "../controllers/application.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

export const applicationRouter = Router();

applicationRouter.use(requireAuth);
applicationRouter.get("/", listApplications);
applicationRouter.post("/", createApplication);
applicationRouter.patch("/:id", updateApplication);
applicationRouter.patch("/:id/status", updateApplicationStatus);
applicationRouter.delete("/:id", deleteApplication);
