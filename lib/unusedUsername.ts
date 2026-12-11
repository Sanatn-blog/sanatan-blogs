import User from "@/models/User";

/** A username made from an email address that no other member has. */
export async function unusedUsername(email: string) {
  const base = email
    .split("@")[0]
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 24)
    .padEnd(3, "0");
  let username = base;
  for (let n = 1; await User.exists({ username }); n++) {
    username = `${base}${n}`;
  }
  return username;
}
