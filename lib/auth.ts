import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { dbConnect } from "./db";
import { User } from "./models";

const COOKIE = "ew_token";

export interface AuthUser {
  _id: { toString(): string };
  name: string;
  email: string;
  type: string;
}

export function signToken(userId: string) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET as string, { expiresIn: "7d" });
}

export function verifyToken(token: string): { id?: string } | null {
  try {
    return jwt.verify(token, process.env.JWT_SECRET as string) as { id?: string };
  } catch {
    return null;
  }
}

/** Reads the auth cookie (or Bearer header) and returns the user doc, or null. */
export async function getAuthUser(request?: NextRequest | Request): Promise<AuthUser | null> {
  let token: string | undefined;
  if (request) {
    const req = request as NextRequest;
    token =
      req.cookies?.get?.(COOKIE)?.value ||
      req.headers?.get?.("authorization")?.replace("Bearer ", "");
  }
  if (!token) {
    const store = await cookies();
    token = store.get(COOKIE)?.value;
  }
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload?.id) return null;
  await dbConnect();
  return User.findById(payload.id).select("-password").lean<AuthUser>();
}

export const AUTH_COOKIE = COOKIE;
