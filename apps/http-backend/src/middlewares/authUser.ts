import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

type TokenPayload = {
  userId: string;
};

export function authenticateUser(
  req: Request,
  res: Response,
  next: NextFunction
) {
  let token = req.cookies?.jwt;

  if (!token && req.headers.authorization) {
    const authHeader = req.headers.authorization;
    if (authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    }
  }

  if (!token) {
    return res.status(401).json({
      message: "User not logged in",
    });
  }

  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET not defined");
    }

    const verified = jwt.verify(
      token,
      process.env.JWT_SECRET
    ) as TokenPayload;

    if (!verified?.userId) {
      return res.status(401).json({
        message: "Invalid token",
      });
    }

    req.userId = verified.userId;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
}