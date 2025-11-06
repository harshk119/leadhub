import type { Request, Response, NextFunction } from "express";
import * as jwt from "jsonwebtoken";

const JWT_SECRET = "d8f9a2f0-91b4-4b6e-a6d2-823d9017ce7f";

export const authenticateToken = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // ✅ Read the token from the cookie instead of the header
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({ error: "Authentication token not found" });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      // If the token is invalid (e.g., expired), send 403 Forbidden
      return res.status(403).json({ error: "Invalid or expired token" });
    }
    // Attach user to the request object
    (req as any).user = user;
    next();
  });
};
