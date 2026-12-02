import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import type { ApiResponse, Role, SessionUser } from "@/types";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json<ApiResponse<T>>({ success: true, data, error: null }, { status });
}

export function fail(error: string, status = 400) {
  return NextResponse.json<ApiResponse<null>>({ success: false, data: null, error }, { status });
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

/** Wraps a route handler with DB connection and consistent error responses. */
export function handler<A extends unknown[]>(fn: (...args: A) => Promise<NextResponse>) {
  return async (...args: A): Promise<NextResponse> => {
    try {
      await connectDB();
      return await fn(...args);
    } catch (err) {
      if (err instanceof ApiError) return fail(err.message, err.status);
      if (err instanceof ZodError) return fail(err.issues[0]?.message ?? "Invalid input", 422);
      console.error(err);
      return fail("Internal server error", 500);
    }
  };
}

export async function parseBody<T>(req: Request, schema: ZodType<T>): Promise<T> {
  const json: unknown = await req.json().catch(() => {
    throw new ApiError("Invalid JSON body", 400);
  });
  return schema.parse(json);
}

export async function requireUser(roles?: Role[]): Promise<SessionUser> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id) throw new ApiError("Authentication required", 401);
  if (roles && !roles.includes(user.role)) throw new ApiError("Forbidden", 403);
  return user as SessionUser;
}

const buckets = new Map<string, { count: number; reset: number }>();

/** Simple in-memory fixed-window limiter. Use a shared store (e.g. Redis) when running multiple instances. */
export function rateLimit(key: string, limit = 20, windowMs = 60_000) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return;
  }
  if (++b.count > limit) throw new ApiError("Too many requests, please slow down", 429);
}

export function clientKey(req: Request, scope: string, userId?: string) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  return `${scope}:${userId ?? ip}`;
}
