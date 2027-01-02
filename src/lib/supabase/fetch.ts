/**
 * Now and then a connection to the database stalls and would hang for a minute.
 * Reading is safe to repeat, so that gives up early and tries again. Saving isn't
 * repeated, because the first try may have worked.
 */
export const steadyFetch: typeof fetch = async (input, init) => {
  const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
  const reading = method === "GET" || method === "HEAD";

  const attempt = (milliseconds: number) => {
    const limit = AbortSignal.timeout(milliseconds);
    return fetch(input, { ...init, signal: init?.signal ? AbortSignal.any([init.signal, limit]) : limit });
  };

  if (!reading) return attempt(25_000);
  for (const milliseconds of [3_000, 5_000]) {
    try {
      return await attempt(milliseconds);
    } catch (error) {
      if (init?.signal?.aborted) throw error;
    }
  }
  return attempt(10_000);
};
