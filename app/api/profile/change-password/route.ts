import { changePassword } from "@/lib/changePassword";
import { requireAuth } from "@/middleware/auth";

export const POST = requireAuth(changePassword);
