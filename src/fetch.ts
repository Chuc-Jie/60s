/**
 * 全局 fetch 兜底超时。
 * 上游偶发挂起时，Vercel Function 会一直等到 maxDuration 才失败；
 * 这里给没有自带 signal 的请求统一加超时，避免整个函数被一个上游拖死。
 * 已显式传 signal 的调用（例如 Common.tryRepoUrl 的 3s 超时）保持原样。
 */
const DEFAULT_TIMEOUT_MS = 10_000

function resolveTimeout(): number {
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.FETCH_TIMEOUT_MS
  const parsed = Number(env ?? '')
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_TIMEOUT_MS
}

const timeoutMs = resolveTimeout()
const originalFetch = globalThis.fetch

if (typeof originalFetch === 'function') {
  const fetchWithTimeout = (input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.signal) return originalFetch(input, init)
    return originalFetch(input, { ...init, signal: AbortSignal.timeout(timeoutMs) })
  }

  globalThis.fetch = fetchWithTimeout as typeof fetch
}
