import { NextResponse } from "next/server";
import { requireAdmin, AuthenticatedRequest } from "@/middleware/auth";

/** The admin behind the admin session. */
export const GET = requireAdmin(async (request: AuthenticatedRequest) =>
  NextResponse.json({ user: request.user }),
);
