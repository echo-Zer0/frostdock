// FaviconService: Efficient persistent two-level favicon caching (Memory Map + CacheStorage API)
import { Icons, getIconSvg } from './icons.js';

const FAVICON_CACHE_NAME = 'ihomepage-favicons-v1';

// Level 1: In-memory map for the current page/session (stores cacheKey -> objectUrl)
const memoryCache = new Map();

// In-flight resolution deduplication: cacheKey -> Promise<string|null>
const pendingRequests = new Map();

// Failed attempts tracking: cacheKey -> timestamp of failure
const failedAttempts = new Map();
const FAILED_TTL_MS = 30 * 1000; // 30 seconds retry window (never block indefinitely)

const KNOWN_DOMAINS = {
  telegram: 'telegram.org',
  notebooklm: 'notebooklm.google.com',
  portsrigger: 'portswigger.net',
  portswigger: 'portswigger.net',
  gmail: 'mail.google.com',
  google: 'google.com'
};

export class FaviconService {
  /**
   * Generates a deterministic, normalized cache key from a raw URL.
   * Uses website origin as the primary identity (e.g. 'https://github.com').
   * Automatically handles common aliases and missing protocols.
   * @param {string} rawUrl 
   * @returns {string|null}
   */
  static getCacheKey(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    let url = rawUrl.trim();
    if (!url || url.startsWith('app:') || url.startsWith('javascript:') || url.startsWith('data:')) {
      return null;
    }

    // Check single-word domain alias
    const lowerClean = url.toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (KNOWN_DOMAINS[lowerClean]) {
      return `https://${KNOWN_DOMAINS[lowerClean]}`;
    }

    if (!/^https?:\/\//i.test(url)) {
      url = 'https://' + url;
    }

    try {
      const parsed = new URL(url);
      let hostname = parsed.hostname.toLowerCase();
      if (!hostname || hostname.length < 3) return null;

      // Handle common typos like portsrigger -> portswigger
      if (hostname.includes('portsrigger')) {
        hostname = hostname.replace('portsrigger', 'portswigger');
      }

      // Handle missing top level domain
      if (!hostname.includes('.')) {
        if (KNOWN_DOMAINS[hostname]) {
          hostname = KNOWN_DOMAINS[hostname];
        } else {
          hostname += '.com';
        }
      }

      return `${parsed.protocol}//${hostname}`;
    } catch {
      return null;
    }
  }

  /**
   * Synchronously retrieves a locally cached favicon Object URL from Level 1 memory cache.
   * Guaranteed ZERO network requests.
   * @param {string} rawUrl 
   * @returns {string|null}
   */
  static getCachedFavicon(rawUrl) {
    const key = this.getCacheKey(rawUrl);
    if (!key) return null;
    return memoryCache.get(key) || null;
  }

  /**
   * Replaces legacy remote Google S2 URL with local-first lookup.
   * Never returns an external remote URL that would cause internet dependency.
   * @param {string} rawUrl 
   * @returns {string|null}
   */
  static getImmediateUrl(rawUrl) {
    return this.getCachedFavicon(rawUrl);
  }

  /**
   * Primary method: Returns local cached favicon.
   * Level 1: Memory Map -> Level 2: Cache Storage -> Level 3: Network Fetch & Cache
   * @param {string} rawUrl 
   * @param {string|null} legacyFaviconUrl - Optional legacy remote favicon to try during first cache
   * @returns {Promise<string|null>}
   */
  static async getFavicon(rawUrl, legacyFaviconUrl = null, forceRefresh = false) {
    const cacheKey = this.getCacheKey(rawUrl);
    if (!cacheKey) return null;

    if (forceRefresh) {
      failedAttempts.delete(cacheKey);
    }

    // 1. Level 1: Memory Cache Hit (Immediate synchronous local Object URL)
    if (!forceRefresh && memoryCache.has(cacheKey)) {
      return memoryCache.get(cacheKey);
    }

    // 2. In-flight Request Deduplication
    if (pendingRequests.has(cacheKey)) {
      return await pendingRequests.get(cacheKey);
    }

    // Launch single coordinated resolution
    const promise = this._resolveAndCache(cacheKey, rawUrl, legacyFaviconUrl, forceRefresh);
    pendingRequests.set(cacheKey, promise);

    try {
      return await promise;
    } finally {
      pendingRequests.delete(cacheKey);
    }
  }

  /**
   * Internal coordinator for Level 2 (Cache Storage) and Level 3 (Network Fetch)
   */
  static async _resolveAndCache(cacheKey, rawUrl, legacyFaviconUrl = null, forceRefresh = false) {
    // 1. Check Level 2: Persistent Cache Storage API
    if (!forceRefresh) {
      try {
        if (typeof caches !== 'undefined') {
          const cache = await caches.open(FAVICON_CACHE_NAME);
          const match = await cache.match(cacheKey);
          if (match && match.ok) {
            const blob = await match.blob();
            if (blob && blob.size > 0) {
              const objectUrl = URL.createObjectURL(blob);
              memoryCache.set(cacheKey, objectUrl);
              return objectUrl;
            }
          }
        }
      } catch (e) {
        console.warn('CacheStorage match error:', e);
      }
    }

    // 2. Check if offline or recently failed
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return null;
    }

    if (!forceRefresh) {
      const failedAt = failedAttempts.get(cacheKey);
      if (failedAt && (Date.now() - failedAt < FAILED_TTL_MS)) {
        return null;
      }
    }

    // 3. Level 3: Network Fetch on Cache Miss
    return await this.fetchAndCacheFavicon(rawUrl, legacyFaviconUrl);
  }

  /**
   * Fetches the favicon using multi-tier fallback, validates image data,
   * stores the response in CacheStorage, and returns a local Object URL.
   */
  static async fetchAndCacheFavicon(rawUrl, legacyFaviconUrl = null) {
    const cacheKey = this.getCacheKey(rawUrl);
    if (!cacheKey) return null;

    let origin = cacheKey;
    let hostname = '';
    try {
      const parsed = new URL(cacheKey);
      hostname = parsed.hostname;
    } catch {
      return null;
    }

    // Multi-tier resolution candidates in priority order
    const candidates = [];

    // If legacy record had a specific URL, try it first
    if (legacyFaviconUrl && typeof legacyFaviconUrl === 'string' && /^https?:\/\//i.test(legacyFaviconUrl)) {
      candidates.push(legacyFaviconUrl);
    }

    // Tier 1: Direct origin /favicon.ico
    candidates.push(`${origin}/favicon.ico`);

    // Tier 2: Google S2 high-res favicon service (domain_url)
    candidates.push(`https://www.google.com/s2/favicons?sz=64&domain_url=${encodeURIComponent(origin)}`);

    // Tier 3: Google S2 high-res favicon service (domain)
    if (hostname) {
      candidates.push(`https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(hostname)}`);
    }

    // Tier 4: Google gstatic social favicon service
    candidates.push(`https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(origin)}&size=64`);

    // Tier 5: DuckDuckGo favicon service
    if (hostname) {
      candidates.push(`https://icons.duckduckgo.com/ip3/${hostname}.ico`);
    }

    // Try candidates in sequential fallback order
    for (const candidateUrl of candidates) {
      const candidateResult = await this._fetchFaviconCandidate(candidateUrl);
      if (candidateResult) {
        const { blob, contentType } = candidateResult;

        try {
          // Store in Cache Storage API
          if (typeof caches !== 'undefined') {
            const cache = await caches.open(FAVICON_CACHE_NAME);
            const responseToCache = new Response(blob, {
              status: 200,
              statusText: 'OK',
              headers: {
                'Content-Type': contentType,
                'Content-Length': blob.size.toString(),
                'X-Cached-Date': Date.now().toString()
              }
            });
            await cache.put(cacheKey, responseToCache);
          }

          // Create local Object URL and populate Level 1 Memory Cache
          const objectUrl = URL.createObjectURL(blob);
          memoryCache.set(cacheKey, objectUrl);
          failedAttempts.delete(cacheKey);

          return objectUrl;
        } catch (storageErr) {
          console.warn('Failed to put favicon into CacheStorage:', storageErr);
          const objectUrl = URL.createObjectURL(blob);
          memoryCache.set(cacheKey, objectUrl);
          return objectUrl;
        }
      }
    }

    // All candidates failed -> record failure timestamp to avoid spamming network
    failedAttempts.set(cacheKey, Date.now());
    return null;
  }

  /**
   * Fetches an individual candidate URL with defensive validation.
   * Verifies response.ok, non-HTML content-type, valid blob size, and real image dimensions.
   */
  static async _fetchFaviconCandidate(candidateUrl) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      const response = await fetch(candidateUrl, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) return null;

      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      // Guard: Some servers return 200 OK with an HTML error page for /favicon.ico
      if (contentType.includes('text/html') || contentType.includes('application/xhtml+xml') || contentType.includes('text/plain')) {
        return null;
      }

      const blob = await response.blob();
      if (!blob || blob.size < 30) return null;

      // Validate blob as a true renderable image
      const isValid = await this._validateImageBlob(blob);
      if (!isValid) return null;

      const cleanType = blob.type && blob.type.startsWith('image/') ? blob.type : (contentType || 'image/x-icon');
      return { blob, contentType: cleanType };
    } catch {
      return null;
    }
  }

  /**
   * Validates whether an image Blob decodes successfully into non-zero dimensions.
   */
  static async _validateImageBlob(blob) {
    // 1. Fast modern decoding via createImageBitmap (runs off-thread, non-DOM)
    if (typeof createImageBitmap === 'function') {
      try {
        const bitmap = await createImageBitmap(blob);
        const valid = bitmap.width > 0 && bitmap.height > 0;
        bitmap.close();
        return valid;
      } catch {
        // Continue to Image fallback if format is ICO or SVG that createImageBitmap might reject
      }
    }

    // 2. Fallback decoding via Image element
    return new Promise((resolve) => {
      const tempUrl = URL.createObjectURL(blob);
      const img = new Image();
      let timer = setTimeout(() => {
        URL.revokeObjectURL(tempUrl);
        resolve(false);
      }, 2000);

      img.onload = () => {
        clearTimeout(timer);
        const valid = img.naturalWidth > 0 && img.naturalHeight > 0;
        URL.revokeObjectURL(tempUrl);
        resolve(valid);
      };

      img.onerror = () => {
        clearTimeout(timer);
        URL.revokeObjectURL(tempUrl);
        resolve(false);
      };

      img.src = tempUrl;
    });
  }

  /**
   * Preloads cached favicons from CacheStorage into Level 1 Memory Cache at startup.
   * Completes in 2-5ms locally so initial page render uses local Object URLs synchronously with ZERO network requests.
   * If any website is not yet cached and online, queues a background fetch.
   */
  static async preload(config) {
    if (!config) return;

    const urls = new Set();

    // 1. Collect websites from desktop shortcuts and folders
    if (Array.isArray(config.websites)) {
      for (const site of config.websites) {
        if (site && site.url && !site.isApp) {
          urls.add(site.url);
        }
      }
    }

    // 2. Collect websites from websiteCenter widgets
    if (Array.isArray(config.widgets)) {
      for (const w of config.widgets) {
        if (w && w.settings && Array.isArray(w.settings.tabs)) {
          for (const tab of w.settings.tabs) {
            if (Array.isArray(tab.links)) {
              for (const link of tab.links) {
                if (link && link.url) {
                  urls.add(link.url);
                }
              }
            }
          }
        }
      }
    }

    if (urls.size === 0 || typeof caches === 'undefined') return;

    try {
      const cache = await caches.open(FAVICON_CACHE_NAME);
      const uncachedUrls = [];

      // Parallel local match across all website cache keys
      await Promise.all(Array.from(urls).map(async (rawUrl) => {
        const cacheKey = this.getCacheKey(rawUrl);
        if (!cacheKey || memoryCache.has(cacheKey)) return;

        try {
          const match = await cache.match(cacheKey);
          if (match && match.ok) {
            const blob = await match.blob();
            if (blob && blob.size > 0) {
              const objectUrl = URL.createObjectURL(blob);
              memoryCache.set(cacheKey, objectUrl);
              return;
            }
          }
        } catch {}

        uncachedUrls.push(rawUrl);
      }));

      // If online and there are uncached websites, fetch them in the background non-blockingly
      if (uncachedUrls.length > 0 && typeof navigator !== 'undefined' && navigator.onLine) {
        setTimeout(() => {
          uncachedUrls.forEach(async (u) => {
            const objectUrl = await this.getFavicon(u);
            if (objectUrl) {
              this.updateDomFavicons(u, objectUrl);
            }
          });
        }, 150);
      }
    } catch (err) {
      console.warn('Favicon preload error:', err);
    }
  }

  /**
   * Updates any rendered DOM icon elements when a background favicon fetch resolves.
   */
  static updateDomFavicons(rawUrl, objectUrl) {
    const cacheKey = this.getCacheKey(rawUrl);
    if (!cacheKey || !objectUrl) return;

    const safeKey = CSS.escape(cacheKey);
    const elements = document.querySelectorAll(`[data-favicon-key="${safeKey}"]`);

    elements.forEach((el) => {
      if (el.tagName === 'IMG') {
        el.src = objectUrl;
        el.style.display = '';
        if (el.nextElementSibling && el.nextElementSibling.classList.contains('fallback-icon-svg')) {
          el.nextElementSibling.style.display = 'none';
        }
      } else if (el.classList.contains('icon-svg-wrapper')) {
        // If parent wrapper rendered fallback SVG, insert the fresh image
        const img = document.createElement('img');
        img.src = objectUrl;
        img.alt = '';
        img.className = el.getAttribute('data-img-class') || 'site-favicon-img';
        img.setAttribute('data-favicon-key', cacheKey);
        img.onerror = () => {
          img.style.display = 'none';
          el.style.display = 'flex';
        };

        el.style.display = 'none';
        el.parentNode.insertBefore(img, el);
      }
    });
  }

  /**
   * Removes a cached favicon from both memory cache and Cache Storage API.
   */
  static async removeCachedFavicon(rawUrl) {
    const cacheKey = this.getCacheKey(rawUrl);
    if (!cacheKey) return;

    // Revoke memory Object URL
    const existing = memoryCache.get(cacheKey);
    if (existing && existing.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(existing);
      } catch {}
    }
    memoryCache.delete(cacheKey);
    pendingRequests.delete(cacheKey);
    failedAttempts.delete(cacheKey);

    // Delete from Cache Storage
    try {
      if (typeof caches !== 'undefined') {
        const cache = await caches.open(FAVICON_CACHE_NAME);
        await cache.delete(cacheKey);
      }
    } catch (e) {
      console.warn('Error deleting favicon from CacheStorage:', e);
    }
  }

  /**
   * Clears the entire favicon cache (revokes all memory Object URLs and deletes CacheStorage).
   */
  static async clearFaviconCache() {
    for (const [key, objUrl] of memoryCache.entries()) {
      if (objUrl && objUrl.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(objUrl);
        } catch {}
      }
    }
    memoryCache.clear();
    pendingRequests.clear();
    failedAttempts.clear();

    try {
      if (typeof caches !== 'undefined') {
        await caches.delete(FAVICON_CACHE_NAME);
      }
    } catch (e) {
      console.warn('Error clearing CacheStorage:', e);
    }
  }

  /**
   * Backward-compatible alias for getFavicon.
   */
  static async resolve(rawUrl) {
    return await this.getFavicon(rawUrl);
  }

  /**
   * Renders HTML with seamless fail-safe onerror fallback.
   * If local cached favicon is available, renders <img> with local Object URL.
   * If not yet available, renders clean SVG fallback while supporting seamless background updates.
   */
  static renderIconHtml(iconSource, fallbackKey = 'defaultWeb', cssClass = 'site-favicon-img', rawUrl = null) {
    const fallbackSvg = getIconSvg(fallbackKey);
    const cacheKey = rawUrl ? this.getCacheKey(rawUrl) : null;
    const keyAttr = cacheKey ? `data-favicon-key="${cacheKey}"` : '';

    // If iconSource not provided, try local memory cache
    let finalSrc = iconSource;
    if (!finalSrc && rawUrl) {
      finalSrc = this.getCachedFavicon(rawUrl);
    }

    if (!finalSrc) {
      return `
        <span class="icon-svg-wrapper fallback-icon-svg" ${keyAttr} data-img-class="${cssClass}" style="display: flex; align-items: center; justify-content: center; width: 100%; height: 100%;">
          ${fallbackSvg}
        </span>
      `;
    }

    // Check if iconSource is a local Object URL, data URI, or asset path
    const isImageSrc = finalSrc.startsWith('blob:') || 
                       finalSrc.startsWith('data:') || 
                       finalSrc.startsWith('assets/') || 
                       finalSrc.startsWith('http://') || 
                       finalSrc.startsWith('https://');

    if (isImageSrc) {
      return `
        <img 
          src="${finalSrc}" 
          alt="" 
          class="${cssClass}" 
          ${keyAttr}
          loading="lazy"
          onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex';"
        />
        <span class="icon-svg-wrapper fallback-icon-svg" style="display: none; align-items: center; justify-content: center; width: 100%; height: 100%;">
          ${fallbackSvg}
        </span>
      `;
    }

    // Otherwise it's a registered icon key in icons.js
    return `<span class="icon-svg-wrapper">${getIconSvg(finalSrc)}</span>`;
  }
}
