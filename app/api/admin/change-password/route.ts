import { changePassword } from "@/lib/changePassword";
import { requireAdmin } from "@/middleware/auth";

export const POST = requireAdmin(changePassword);
