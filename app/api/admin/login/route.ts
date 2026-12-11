import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { generateAdminToken } from "@/lib/jwt";
import { rateLimit } from "@/middleware/auth";
import User from "@/models/User";

/** Starts an admin session. The normal login never does. */
async function adminLoginHandler(request: NextRequest) {
  try {
    const { emailOrUsername, password } = await request
      .json()
      .catch(() => ({}));
    if (
      typeof emailOrUsername !== "string" ||
      typeof password !== "string" ||
      !emailOrUsername.trim() ||
      !password
    ) {
      return NextResponse.json(
        { error: "Enter your email or username, and your password." },
        { status: 400 },
      );
    }

    await connectDB();
    const identifier = emailOrUsername.trim().toLowerCase();
    const user = await User.findOne({
      $or: [{ username: identifier }, { email: identifier }],
      role: { $in: ["admin", "super_admin"] },
      status: "approved",
    }).select("+password");

    // One answer for every failure, so it does not tell who is an admin.
    if (!user?.password || !(await user.comparePassword(password))) {
      return NextResponse.json(
        { error: "These are not the details of an admin account." },
        { status: 401 },
      );
    }

    await User.updateOne({ _id: user._id }, { lastLogin: new Date() });

    return NextResponse.json({
      token: generateAdminToken(user._id.toString()),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 },
    );
  }
}

export const POST = rateLimit(10, 15 * 60 * 1000)(adminLoginHandler);
