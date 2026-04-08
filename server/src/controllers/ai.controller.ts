import type { Request, Response } from "express";
import { parseJobDescription } from "../services/ai.service.js";
import { assertString } from "../utils/validators.js";

export async function parseJobDescriptionController(req: Request, res: Response): Promise<void> {
  const jobDescription = assertString(req.body.jobDescription, "Job description");
  const payload = await parseJobDescription(jobDescription);

  res.json(payload);
}
