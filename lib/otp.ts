import { createHmac, randomInt, timingSafeEqual } from "crypto";
import User, { IUser } from "@/models/User";

/**
 * One-time codes sent by email.
 *
 * A 6-digit code is only safe if it cannot be guessed, so every code allows
 * MAX_ATTEMPTS tries and every account MAX_SENDS_PER_DAY codes. The counters
 * live on the user document because the app can run as many instances.
 */
export type CodePurpose = "verify-email" | "reset-password";

export const MAX_ATTEMPTS = 5;
const MAX_SENDS_PER_DAY = 10;
const CODE_LIFETIME = 10 * 60 * 1000;
const RESEND_AFTER = 55 * 1000; // the page allows a resend after 60 seconds
const DAY = 24 * 60 * 60 * 1000;

// Only a keyed hash is stored, so reading the database (or an admin API) does
// not give away a working code.
function hashCode(userId: string, purpose: CodePurpose, code: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Please define the JWT_SECRET environment variable");
  }
  return createHmac("sha256", secret)
    .update(`otp:${purpose}:${userId}:${code}`)
    .digest("hex");
}

const generateCode = () => randomInt(100000, 1000000).toString();

/** A code plus the fields to store with it, for a user that is not saved yet. */
export function createFirstCode(userId: string, purpose: CodePurpose) {
  const code = generateCode();
  const now = new Date();
  return {
    code,
    fields: {
      otp: hashCode(userId, purpose, code),
      otpExpiry: new Date(now.getTime() + CODE_LIFETIME),
      otpAttempts: 0,
      otpSentAt: now,
      otpSends: 1,
      otpWindowStart: now,
    },
  };
}

/**
 * Stores a new code for the user and returns it, or returns null if one was
 * sent moments ago or the daily limit is used up.
 */
export async function issueCode(
  userId: string,
  purpose: CodePurpose,
): Promise<string | null> {
  const code = generateCode();
  const now = new Date();
  const dayAgo = new Date(now.getTime() - DAY);
  const newWindow = {
    $lte: [{ $ifNull: ["$otpWindowStart", new Date(0)] }, dayAgo],
  };

  // The limits are part of the filter, so parallel requests cannot pass them.
  const result = await User.updateOne(
    {
      _id: userId,
      $and: [
        {
          $or: [
            { otpSentAt: null },
            { otpSentAt: { $lte: new Date(now.getTime() - RESEND_AFTER) } },
          ],
        },
        {
          $or: [
            { otpSends: null },
            { otpSends: { $lt: MAX_SENDS_PER_DAY } },
            { otpWindowStart: { $lte: dayAgo } },
          ],
        },
      ],
    },
    [
      {
        $set: {
          otp: hashCode(userId, purpose, code),
          otpExpiry: new Date(now.getTime() + CODE_LIFETIME),
          otpAttempts: 0,
          otpSentAt: now,
          otpSends: {
            $cond: [newWindow, 1, { $add: [{ $ifNull: ["$otpSends", 0] }, 1] }],
          },
          otpWindowStart: { $cond: [newWindow, now, "$otpWindowStart"] },
        },
      },
    ],
  );

  return result.modifiedCount === 1 ? code : null;
}

/**
 * Checks a code and uses up one attempt. Returns the stored hash when the code
 * is right, so the caller can clear exactly that code, and null otherwise.
 */
export async function checkCode(
  userId: string,
  purpose: CodePurpose,
  code: string,
): Promise<string | null> {
  // Count the attempt before comparing: otherwise parallel guesses would all
  // be compared before the first one is counted.
  const user = await User.findOneAndUpdate(
    {
      _id: userId,
      otp: { $type: "string" },
      otpExpiry: { $gt: new Date() },
      otpAttempts: { $lt: MAX_ATTEMPTS },
    },
    { $inc: { otpAttempts: 1 } },
  )
    .select("+otp")
    .lean<Pick<IUser, "otp"> | null>();

  if (!user?.otp) return null;

  const expected = Buffer.from(user.otp);
  const actual = Buffer.from(hashCode(userId, purpose, code));
  return expected.length === actual.length && timingSafeEqual(expected, actual)
    ? user.otp
    : null;
}

/** Spread into an update once a code has been used. Send limits stay. */
export const clearedCode = { otp: "", otpExpiry: "", otpAttempts: "" };

export const CODE_REJECTED = `This code is not correct or has expired. After ${MAX_ATTEMPTS} wrong tries you need a new code.`;
