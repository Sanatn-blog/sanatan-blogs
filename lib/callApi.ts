import { ADMIN_SESSION_ENDED, ADMIN_TOKEN, isAdminPath } from "./adminSession";

/**
 * Calls one of our APIs from the browser, as the logged-in user, or on the
 * admin pages as the logged-in admin. Throws an Error with a message fit to
 * show.
 */
export async function callApi<T = unknown>(
  url: string,
  method = "GET",
  body?: object,
): Promise<T> {
  const tokenKey = isAdminPath(window.location.pathname)
    ? ADMIN_TOKEN
    : "accessToken";
  const isForm = body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${localStorage.getItem(tokenKey)}`,
        ...(body && !isForm && { "Content-Type": "application/json" }),
      },
      body: isForm ? body : body && JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new Error("Could not connect. Check your connection and try again.");
  }
  if (response.status === 401) {
    if (tokenKey === ADMIN_TOKEN)
      window.dispatchEvent(new Event(ADMIN_SESSION_ENDED));
    throw new Error("Your session has ended. Log in again to continue.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}
