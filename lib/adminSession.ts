export const ADMIN_PATH = "/sanatan-super-admin";

/** Where the browser keeps the admin session, apart from the normal login. */
export const ADMIN_TOKEN = "adminToken";

/** Sent on the window when the server no longer accepts the admin session. */
export const ADMIN_SESSION_ENDED = "admin-session-ended";

export const isAdminPath = (pathname: string) =>
  pathname === ADMIN_PATH || pathname.startsWith(`${ADMIN_PATH}/`);
