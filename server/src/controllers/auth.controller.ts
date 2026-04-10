import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { UserModel, type UserDocument } from "../models/user.model.js";
import { AppError } from "../utils/app-error.js";
import { signToken } from "../utils/jwt.js";
import { assertEmail, assertName, assertPasswordForLogin, assertStrongPassword } from "../utils/validators.js";

const BCRYPT_SALT_ROUNDS = 12;

function formatAuthResponse(user: { id: string; email: string; name: string }) {
  const token = signToken({
    userId: user.id,
    email: user.email,
    name: user.name
  });

  return {
    token,
    user
  };
}

export async function register(req: Request, res: Response): Promise<void> {
  const name = assertName(req.body.name);
  const email = assertEmail(req.body.email);
  const password = assertStrongPassword(req.body.password);
  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  let user: UserDocument;

  try {
    user = await UserModel.create({ name, email, passwordHash });
  } catch (error) {
    const mongoError = error as { code?: number };
    if (mongoError.code === 11000) {
      throw new AppError("An account with that email already exists.", 409);
    }

    throw error;
  }

  res.status(201).json(
    formatAuthResponse({
      id: user._id.toString(),
      email: user.email,
      name: user.name
    })
  );
}

export async function login(req: Request, res: Response): Promise<void> {
  const email = assertEmail(req.body.email);
  const password = assertPasswordForLogin(req.body.password);

  const user = await UserModel.findOne({ email });
  if (!user) {
    throw new AppError("Invalid email or password.", 401);
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError("Invalid email or password.", 401);
  }

  res.json(
    formatAuthResponse({
      id: user._id.toString(),
      email: user.email,
      name: user.name
    })
  );
}

export async function me(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError("Authentication required.", 401);
  }

  res.json({
    user: {
      id: req.user.userId,
      email: req.user.email,
      name: req.user.name
    }
  });
}
