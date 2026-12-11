/**
 * Calls one of our APIs as the logged-in user, from the browser. Throws an
 * Error with a message fit to show.
 */
export async function callApi<T = unknown>(
  url: string,
  method = "GET",
  body?: object,
): Promise<T> {
  const isForm = body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        ...(body && !isForm && { "Content-Type": "application/json" }),
      },
      body: isForm ? body : body && JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new Error("Could not connect. Check your connection and try again.");
  }
  if (response.status === 401) {
    throw new Error("Your session has ended. Log in again to continue.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}
