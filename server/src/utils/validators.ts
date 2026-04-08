import { AppError } from "./app-error.js";
import { applicationStatuses, type ApplicationStatus } from "../types/application.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function assertString(value: unknown, fieldName: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new AppError(`${fieldName} is required.`);
  }

  return value.trim();
}

export function asOptionalString(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function asDate(value: unknown, fallback = new Date()): Date {
  if (typeof value !== "string") {
    return fallback;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : date;
}

export function asStatus(value: unknown): ApplicationStatus {
  if (typeof value === "string" && applicationStatuses.includes(value as ApplicationStatus)) {
    return value as ApplicationStatus;
  }

  return "Applied";
}

export function assertName(value: unknown): string {
  const name = assertString(value, "Name");

  if (name.length < 2) {
    throw new AppError("Name must be at least 2 characters.");
  }

  if (name.length > 80) {
    throw new AppError("Name must be 80 characters or less.");
  }

  return name;
}

export function assertEmail(value: unknown): string {
  const email = assertString(value, "Email").toLowerCase();

  if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    throw new AppError("Enter a valid email address.");
  }

  return email;
}

export function assertPasswordForLogin(value: unknown): string {
  const password = assertString(value, "Password");

  if (password.length > 128) {
    throw new AppError("Password is too long.");
  }

  return password;
}

export function assertStrongPassword(value: unknown): string {
  const password = assertString(value, "Password");

  if (password.length < 10) {
    throw new AppError("Password must be at least 10 characters.");
  }

  if (password.length > 128) {
    throw new AppError("Password must be 128 characters or less.");
  }

  if (!/[a-z]/.test(password)) {
    throw new AppError("Password must include at least one lowercase letter.");
  }

  if (!/[A-Z]/.test(password)) {
    throw new AppError("Password must include at least one uppercase letter.");
  }

  if (!/[0-9]/.test(password)) {
    throw new AppError("Password must include at least one number.");
  }

  if (!/[^A-Za-z0-9]/.test(password)) {
    throw new AppError("Password must include at least one special character.");
  }

  return password;
}
