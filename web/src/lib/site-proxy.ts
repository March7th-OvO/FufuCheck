import { isLocalApiUrl } from '@lmfpd/shared/api-url'
import { coded } from '@lmfpd/shared/detection'
import type { ApiConfig } from '@lmfpd/shared/types'

type ProxyRequest = { url: string; format: ApiConfig['format'] } & (
  { body: Record<string, unknown> } | { method: 'GET'; after_id?: string; after_param?: string }
)

/** Catch unsupported local targets before sending a request. The Worker validates every destination. */
export function validateSiteProxyTarget(url: string) {
  const target = new URL(url)
  if (target.protocol !== 'https:' || target.port || isLocalApiUrl(target) || /^[\d.]+$|^\[/.test(target.hostname)) {
    throw coded('The site proxy requires a public HTTPS API hostname on port 443.', 'invalid_base_url')
  }
}

/** Keep API credentials on the same-origin request. The Worker applies the upstream protocol's headers. */
export function postToSiteProxy(apiKey: string, request: ProxyRequest, signal: AbortSignal, stream = false) {
  validateSiteProxyTarget(request.url)
  return fetch('/api/proxy', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      Accept: stream ? 'text/event-stream' : 'application/json',
    },
    body: JSON.stringify(request),
    signal,
    redirect: 'error',
    credentials: 'omit',
    cache: 'no-store',
  })
}
