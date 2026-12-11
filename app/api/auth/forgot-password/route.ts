import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { sendEmail, generatePasswordResetEmail } from '@/lib/email';
import { issueCode } from '@/lib/otp';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { email } = body;

    // Validate email
    if (!email || typeof email !== 'string') {
      return NextResponse.json(
        { message: 'Email is required' },
        { status: 400 }
      );
    }

    // Email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: 'Please enter a valid email address' },
        { status: 400 }
      );
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      // For security reasons, don't reveal if email exists or not
      return NextResponse.json(
        { message: 'If an account with this email exists, a reset code has been sent' },
        { status: 200 }
      );
    }

    // Check if user is approved
    if (user.status !== 'approved') {
      return NextResponse.json(
        { message: 'If an account with this email exists, a reset code has been sent' },
        { status: 200 }
      );
    }

    const otp = await issueCode(user._id.toString(), 'reset-password');

    // Too soon or too many codes. Answer the same as always, so this does not
    // reveal that the account exists.
    if (!otp) {
      return NextResponse.json(
        { message: 'If an account with this email exists, a reset code has been sent' },
        { status: 200 }
      );
    }

    // Send password reset email
    const emailContent = generatePasswordResetEmail(email, otp, user.name);
    await sendEmail({
      to: email,
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text
    });

    return NextResponse.json(
      { message: 'If an account with this email exists, a reset code has been sent' },
      { status: 200 }
    );

  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
} 