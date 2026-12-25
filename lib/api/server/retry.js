const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Runs an API read with a timeout and retries. Client errors (4xx except 429) are final.
 * Throws when the API stays unreachable, so an outage is never cached as "not found".
 */
export async function fetchWithRetry(request, { timeout = 15000 } = {}) {
  let lastError
  for (const delay of [0, 700, 2000]) {
    if (delay) await wait(delay)
    try {
      return await request(AbortSignal.timeout(timeout))
    } catch (error) {
      if (error.status >= 400 && error.status < 500 && error.status !== 429) throw error
      lastError = error
    }
  }
  throw lastError
}
