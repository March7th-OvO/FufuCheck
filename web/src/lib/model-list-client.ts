import {
  fetchModelList,
  type ModelListConfig,
  type ModelsTransport,
} from '@lmfpd/shared/model-list'
import { postToSiteProxy } from '@/lib/site-proxy'

/** Relay each upstream GET through the site proxy, including any pagination cursor. */
const proxyModelsTransport: ModelsTransport = (url, config, signal, page) =>
  postToSiteProxy(config.apiKey.trim() || 'sk-none', {
    url,
    format: config.format,
    method: 'GET',
    ...(page && { after_id: page.afterId, after_param: page.param }),
  }, signal)

export function fetchModelsForConfig(config: ModelListConfig, signal?: AbortSignal) {
  return fetchModelList(config, proxyModelsTransport, signal)
}
