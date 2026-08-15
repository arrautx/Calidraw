import { type Request, type Response, type NextFunction } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prismaClient } from "@repo/db"

import { UserSignupSchema, UserSigninSchema } from "@workspace/common";

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET not defined");
}

const JWT_SECRET = process.env.JWT_SECRET;

const cookieOptions = {
  httpOnly: true,
  secure: false,
  sameSite: "lax" as const,
  maxAge: 30 * 24 * 60 * 60 * 1000,
};

export async function signupController(req: Request, res: Response) {
  const validatedInput = UserSignupSchema.safeParse(req.body);

  if (!validatedInput.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid inputs",
    });
  }

  try {
    const { username, password, name } = validatedInput.data;
    const existingUser = await prismaClient.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Username already taken",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prismaClient.user.create({
      data: {
        username,
        name,
        password: hashedPassword,
      },
    });

    const token = jwt.sign({ userId: newUser.id }, JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("jwt", token, cookieOptions);

    return res.status(201).json({
      success: true,
      message: "User created",
      user: {
        id: newUser.id,
        username: newUser.username,
        name: newUser.name,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create account",
    });
  }
}

export async function signinController(req: Request, res: Response) {
  const validatedInput = UserSigninSchema.safeParse(req.body);

  if (!validatedInput.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid inputs",
    });
  }

  try {
    const { username, password } = validatedInput.data;

    const existingUser = await prismaClient.user.findUnique({
      where: { username },
    });

    if (!existingUser) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    const isMatch = await bcrypt.compare(password, existingUser.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    const token = jwt.sign({ userId: existingUser.id }, JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("jwt", token, cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: existingUser.id,
        username: existingUser.username,
        name: existingUser.name,
        token: token,
      },
    });
  } catch (error) {
    console.error("Signin error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to login",
    });
  }
}

export async function signoutController(req: Request, res: Response) {
  res.clearCookie("jwt", cookieOptions);

  return res.json({
    success: true,
    message: "Logged out",
  });
}

export async function infoController(req: Request, res: Response) {
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "User not authenticated",
    });
  }

  try {
    const user = await prismaClient.user.findUnique({
      where: {
        id: userId, 
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const safeUser = {
      id: user.id,
      username: user.username,
      name: user.name,
    };

    return res.status(200).json({
      success: true,
      message: "User info",
      user: safeUser,
    });

  } catch (e) {
    console.error(e);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your profile information. Please refresh.",
    });
  }
}