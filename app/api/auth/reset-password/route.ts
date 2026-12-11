import { NextRequest, NextResponse } from 'next/server';
import bcryptjs from 'bcryptjs';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { checkCode, clearedCode, CODE_REJECTED } from '@/lib/otp';

const codeRejected = () =>
  NextResponse.json({ message: CODE_REJECTED, field: 'otp' }, { status: 400 });

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { email, otp, newPassword } = body;

    // Validate required fields
    if (!email || !otp || !newPassword) {
      return NextResponse.json(
        { message: 'Email, OTP, and new password are required' },
        { status: 400 }
      );
    }

    if (
      typeof email !== 'string' ||
      typeof otp !== 'string' ||
      typeof newPassword !== 'string'
    ) {
      return NextResponse.json({ message: 'Invalid request' }, { status: 400 });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: 'Please enter a valid email address' },
        { status: 400 }
      );
    }

    // Password validation
    if (newPassword.length < 6) {
      return NextResponse.json(
        { message: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    // Additional password strength validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
    if (!passwordRegex.test(newPassword)) {
      return NextResponse.json(
        { message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number' },
        { status: 400 }
      );
    }

    // Find user by email (include password for comparison)
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    
    // One answer for every failure below, so it does not reveal whether the
    // account exists, is approved, or has a code waiting.
    if (!user || user.status !== 'approved') {
      return codeRejected();
    }

    const usedCode = await checkCode(user._id.toString(), 'reset-password', otp);
    if (!usedCode) {
      return codeRejected();
    }

    // Check if new password is different from current password
    if (user.password) {
      try {
        const isSamePassword = await bcryptjs.compare(newPassword, user.password);
        if (isSamePassword) {
          return NextResponse.json(
            { message: 'New password must be different from your current password' },
            { status: 400 }
          );
        }
      } catch (compareError) {
        console.error('Password comparison error:', compareError);
        // Continue with password reset even if comparison fails
      }
    }

    // Hash the new password
    const saltRounds = 12;
    const hashedNewPassword = await bcryptjs.hash(newPassword, saltRounds);

    // Matching on the code makes it single use, even for parallel requests.
    // updateOne avoids the pre-save hook, which would hash the password again.
    const updateResult = await User.updateOne(
      { _id: user._id, otp: usedCode },
      { $set: { password: hashedNewPassword }, $unset: clearedCode }
    );

    if (updateResult.modifiedCount === 0) {
      return codeRejected();
    }

    return NextResponse.json(
      { message: 'Password reset successfully' },
      { status: 200 }
    );

  } catch (error) {
    console.error('Reset password error:', error);
    
    return NextResponse.json(
      { message: 'Internal server error. Please try again.' },
      { status: 500 }
    );
  }
} 