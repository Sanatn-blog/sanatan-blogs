import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { requireAdmin, AuthenticatedRequest } from "@/middleware/auth";

// POST - Give a member a new password
async function resetPasswordHandler(
  request: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { newPassword } = await request.json();

    if (
      typeof newPassword !== "string" ||
      newPassword.length < 6 ||
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword)
    ) {
      return NextResponse.json(
        {
          error:
            "Use 6 or more characters, with an uppercase letter, a lowercase letter and a number",
        },
        { status: 400 },
      );
    }

    if (id === request.user?._id) {
      return NextResponse.json(
        { error: "Change your own password in Settings" },
        { status: 400 },
      );
    }

    await connectDB();
    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Otherwise an admin could take over the account of a super admin.
    if (user.role !== "user" && request.user?.role !== "super_admin") {
      return NextResponse.json(
        { error: "Only a super admin can reset the password of an admin" },
        { status: 403 },
      );
    }

    // Not hashed here: the User model does that when it saves. Hashing it twice
    // stores a password that nobody can log in with.
    user.password = newPassword;
    await user.save();

    console.log(`Password of user ${id} reset by admin ${request.user?._id}`);

    return NextResponse.json({ message: "Password reset successfully" });
  } catch (error) {
    console.error("Password reset error:", error);
    return NextResponse.json(
      { error: "Could not reset the password" },
      { status: 500 },
    );
  }
}

export const POST = requireAdmin(resetPasswordHandler);
