import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { applicationStatuses } from "../types/application.js";

const applicationSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    company: {
      type: String,
      required: true,
      trim: true
    },
    role: {
      type: String,
      required: true,
      trim: true
    },
    jobDescription: {
      type: String,
      default: ""
    },
    jdLink: {
      type: String,
      default: ""
    },
    notes: {
      type: String,
      default: ""
    },
    dateApplied: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: applicationStatuses,
      default: "Applied"
    },
    salaryRange: {
      type: String,
      default: ""
    },
    requiredSkills: {
      type: [String],
      default: []
    },
    niceToHaveSkills: {
      type: [String],
      default: []
    },
    seniority: {
      type: String,
      default: ""
    },
    location: {
      type: String,
      default: ""
    },
    resumeSuggestions: {
      type: [String],
      default: []
    },
    lastFollowUpDate: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

export type ApplicationDocument = InferSchemaType<typeof applicationSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const ApplicationModel = mongoose.model("Application", applicationSchema);
