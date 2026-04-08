import type { FilterQuery } from "mongoose";
import type { Request, Response } from "express";
import { ApplicationModel, type ApplicationDocument } from "../models/application.model.js";
import type { ApplicationStatus } from "../types/application.js";
import { AppError } from "../utils/app-error.js";
import {
  asDate,
  asOptionalString,
  asStatus,
  asStringArray,
  assertString
} from "../utils/validators.js";

function serializeApplication(application: ApplicationDocument) {
  return {
    id: application._id.toString(),
    company: application.company,
    role: application.role,
    jobDescription: application.jobDescription,
    jdLink: application.jdLink,
    notes: application.notes,
    dateApplied: application.dateApplied.toISOString(),
    status: application.status,
    salaryRange: application.salaryRange,
    requiredSkills: application.requiredSkills,
    niceToHaveSkills: application.niceToHaveSkills,
    seniority: application.seniority,
    location: application.location,
    resumeSuggestions: application.resumeSuggestions,
    lastFollowUpDate: application.lastFollowUpDate
      ? application.lastFollowUpDate.toISOString()
      : null,
    createdAt: application.createdAt.toISOString(),
    updatedAt: application.updatedAt.toISOString()
  };
}

function buildApplicationPayload(body: Record<string, unknown>) {
  return {
    company: assertString(body.company, "Company"),
    role: assertString(body.role, "Role"),
    jobDescription: asOptionalString(body.jobDescription) ?? "",
    jdLink: asOptionalString(body.jdLink) ?? "",
    notes: asOptionalString(body.notes) ?? "",
    dateApplied: asDate(body.dateApplied),
    status: asStatus(body.status),
    salaryRange: asOptionalString(body.salaryRange) ?? "",
    requiredSkills: asStringArray(body.requiredSkills),
    niceToHaveSkills: asStringArray(body.niceToHaveSkills),
    seniority: asOptionalString(body.seniority) ?? "",
    location: asOptionalString(body.location) ?? "",
    resumeSuggestions: asStringArray(body.resumeSuggestions).slice(0, 5),
    lastFollowUpDate: asOptionalString(body.lastFollowUpDate)
      ? asDate(body.lastFollowUpDate)
      : null
  };
}

export async function listApplications(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError("Authentication required.", 401);
  }

  const search = asOptionalString(req.query.search);
  const status = asOptionalString(req.query.status) as ApplicationStatus | undefined;

  const filter: FilterQuery<ApplicationDocument> = {
    userId: req.user.userId
  };

  if (search) {
    filter.$or = [
      { company: { $regex: search, $options: "i" } },
      { role: { $regex: search, $options: "i" } },
      { notes: { $regex: search, $options: "i" } }
    ];
  }

  if (status) {
    filter.status = status;
  }

  const applications = await ApplicationModel.find(filter).sort({ updatedAt: -1 });

  res.json({
    applications: applications.map((application) => serializeApplication(application as ApplicationDocument))
  });
}

export async function createApplication(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError("Authentication required.", 401);
  }

  const payload = buildApplicationPayload(req.body as Record<string, unknown>);

  const application = await ApplicationModel.create({
    ...payload,
    userId: req.user.userId
  });

  res.status(201).json({ application: serializeApplication(application as ApplicationDocument) });
}

export async function updateApplication(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError("Authentication required.", 401);
  }

  const payload = buildApplicationPayload(req.body as Record<string, unknown>);

  const application = await ApplicationModel.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.userId },
    payload,
    { new: true }
  );

  if (!application) {
    throw new AppError("Application not found.", 404);
  }

  res.json({ application: serializeApplication(application as ApplicationDocument) });
}

export async function updateApplicationStatus(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError("Authentication required.", 401);
  }

  const status = asStatus(req.body.status);

  const application = await ApplicationModel.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.userId },
    { status },
    { new: true }
  );

  if (!application) {
    throw new AppError("Application not found.", 404);
  }

  res.json({ application: serializeApplication(application as ApplicationDocument) });
}

export async function deleteApplication(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError("Authentication required.", 401);
  }

  const application = await ApplicationModel.findOneAndDelete({
    _id: req.params.id,
    userId: req.user.userId
  });

  if (!application) {
    throw new AppError("Application not found.", 404);
  }

  res.status(204).send();
}
