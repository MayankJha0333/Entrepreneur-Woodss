import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { dbConnect } from "./db";
import { User } from "./models";

const COOKIE = "ew_token";

export function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

/** Reads the auth cookie (or Bearer header) and returns the user doc, or null. */
export async function getAuthUser(request) {
  let token;
  if (request) {
    token =
      request.cookies?.get?.(COOKIE)?.value ||
      request.headers?.get?.("authorization")?.replace("Bearer ", "");
  }
  if (!token) {
    const store = await cookies();
    token = store.get(COOKIE)?.value;
  }
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload?.id) return null;
  await dbConnect();
  return User.findById(payload.id).select("-password").lean();
}

export const AUTH_COOKIE = COOKIE;
