/**
 * 纯前端网站监控服务
 * 
 * 技术实现说明：
 * - 基于浏览器原生能力进行网站可访问性检测和性能测量
 * - 不依赖任何后端服务、Worker、数据库或私有API
 * - 使用多种浏览器可行的探测方式（img/fetch/link preconnect）
 * 
 * 重要限制：
 * - 无法读取HTTP状态码（跨域限制）
 * - 无法执行ICMP Ping（浏览器不支持）
 * - 结果受用户网络环境、CORS策略、CDN缓存影响
 * - 所有指标为"用户侧感知性能"，非服务器真实性能
 */

export type ServiceStatus = "up" | "degraded" | "down" | "testing"
export type ServiceCategory = "AI" | "Video/Music" | "Search/Infrastructure"

/**
 * 监控结果数据结构
 */
export interface MonitorResult {
  name: string
  category: ServiceCategory
  testUrl: string
  faviconUrl: string
  homepage: string
  status: ServiceStatus
  /** 总延迟（近似值，包含DNS+TCP+TLS+HTTP往返） */
  latency: number | null
  /** Time to First Byte（首字节时间，近似值） */
  ttfb: number | null
  /** 资源加载完成时间 */
  loadTime: number | null
  /** DNS解析时间（仅在支持Resource Timing时可用） */
  dnsTime: number | null
  /** TCP连接时间（近似值） */
  connectTime: number | null
  /** 检测方法 */
  method: "image" | "fetch" | "preconnect" | "timeout"
  /** 最后检测时间戳 */
  lastChecked: number
  /** 错误信息 */
  error?: string
}

/**
 * 服务配置
 */
export interface ServiceConfig {
  name: string
  category: ServiceCategory
  /** 测试URL（通常使用favicon或小图片） */
  testUrl: string
  /** 图标URL */
  faviconUrl: string
  /** 服务主页 */
  homepage: string
  /** 备用测试URL */
  fallbackUrls?: string[]
}

/**
 * 内置网站清单
 * 可通过添加新条目轻松扩展
 */
export const SERVICES: ServiceConfig[] = [
  // ==================== AI 服务 ====================
  {
    name: "ChatGPT",
    category: "AI",
    testUrl: "https://cdn.oaistatic.com/favicon.ico",
    faviconUrl: "https://cdn.oaistatic.com/favicon.ico",
    homepage: "https://chat.openai.com",
    fallbackUrls: ["https://openai.com/favicon.ico"],
  },
  {
    name: "Claude",
    category: "AI",
    testUrl: "https://claude.ai/favicon.ico",
    faviconUrl: "https://claude.ai/favicon.ico",
    homepage: "https://claude.ai",
  },
  {
    name: "Gemini",
    category: "AI",
    testUrl: "https://www.gstatic.com/lamda/images/gemini_favicon_f069958c85030456e93de685481c559f160ea06b.png",
    faviconUrl: "https://www.gstatic.com/lamda/images/gemini_favicon_f069958c85030456e93de685481c559f160ea06b.png",
    homepage: "https://gemini.google.com",
    fallbackUrls: ["https://gemini.google.com/favicon.ico"],
  },
  // {
  //   name: "Perplexity",
  //   category: "AI",
  //   testUrl: "https://www.perplexity.ai/favicon.ico",
  //   faviconUrl: "https://www.perplexity.ai/favicon.ico",
  //   homepage: "https://www.perplexity.ai",
  // },

  // ==================== 视频/音乐 ====================
  {
    name: "YouTube",
    category: "Video/Music",
    testUrl: "https://www.youtube.com/s/desktop/f8b6e470/img/favicon.ico",
    faviconUrl: "https://www.youtube.com/s/desktop/f8b6e470/img/favicon.ico",
    homepage: "https://www.youtube.com",
    fallbackUrls: ["https://www.youtube.com/favicon.ico"],
  },
  {
    name: "Spotify",
    category: "Video/Music",
    testUrl: "https://open.spotifycdn.com/cdn/images/favicon32.b64ecc03.png",
    faviconUrl: "https://open.spotifycdn.com/cdn/images/favicon32.b64ecc03.png",
    homepage: "https://www.spotify.com",
    fallbackUrls: ["https://www.spotify.com/favicon.ico"],
  },
  {
    name: "Netflix",
    category: "Video/Music",
    testUrl: "https://assets.nflxext.com/ffe/siteui/common/icons/nficon2016.ico",
    faviconUrl: "https://assets.nflxext.com/ffe/siteui/common/icons/nficon2016.ico",
    homepage: "https://www.netflix.com",
    fallbackUrls: ["https://www.netflix.com/favicon.ico"],
  },
  {
    name: "TikTok",
    category: "Video/Music",
    testUrl: "https://sf-static.tiktokcdn.com/obj/eden-sg/uhtyvueh7nulogpoguhm/tiktok-icon2.png",
    faviconUrl: "https://sf-static.tiktokcdn.com/obj/eden-sg/uhtyvueh7nulogpoguhm/tiktok-icon2.png",
    homepage: "https://www.tiktok.com",
    fallbackUrls: ["https://www.tiktok.com/favicon.ico"],
  },
  {
    name: "Twitch",
    category: "Video/Music",
    testUrl: "https://static.twitchcdn.net/assets/favicon-32-d6025c14e900565d6177.png",
    faviconUrl: "https://static.twitchcdn.net/assets/favicon-32-d6025c14e900565d6177.png",
    homepage: "https://www.twitch.tv",
    fallbackUrls: ["https://www.twitch.tv/favicon.ico"],
  },

  // ==================== 搜索/基础设施 ====================
  {
    name: "Google",
    category: "Search/Infrastructure",
    testUrl: "https://www.google.com/favicon.ico",
    faviconUrl: "https://www.google.com/favicon.ico",
    homepage: "https://www.google.com",
  },
  {
    name: "Bing",
    category: "Search/Infrastructure",
    testUrl: "https://www.bing.com/sa/simg/favicon-trans-bg-blue-mg.ico",
    faviconUrl: "https://www.bing.com/sa/simg/favicon-trans-bg-blue-mg.ico",
    homepage: "https://www.bing.com",
    fallbackUrls: ["https://www.bing.com/favicon.ico"],
  },
  {
    name: "GitHub",
    category: "Search/Infrastructure",
    testUrl: "https://github.githubassets.com/favicons/favicon.svg",
    faviconUrl: "https://github.githubassets.com/favicons/favicon.svg",
    homepage: "https://github.com",
    fallbackUrls: ["https://github.com/favicon.ico"],
  },
  {
    name: "Cloudflare",
    category: "Search/Infrastructure",
    testUrl: "https://www.cloudflare.com/favicon.ico",
    faviconUrl: "https://www.cloudflare.com/favicon.ico",
    homepage: "https://www.cloudflare.com",
  },
  {
    name: "AWS",
    category: "Search/Infrastructure",
    testUrl: "https://a0.awsstatic.com/libra-css/images/site/fav/favicon.ico",
    faviconUrl: "https://a0.awsstatic.com/libra-css/images/site/fav/favicon.ico",
    homepage: "https://aws.amazon.com",
    fallbackUrls: ["https://aws.amazon.com/favicon.ico"],
  },
]

// ==================== 配置常量 ====================
/** 超时阈值（毫秒） */
const TIMEOUT_MS = 10000
/** 性能降级阈值（毫秒）- 超过此值标记为degraded */
const DEGRADED_THRESHOLD_MS = 3000
/** 低延迟阈值（毫秒）- 低于此值表示性能良好 */
const GOOD_LATENCY_MS = 500

/**
 * 测试结果接口
 */
interface TestResult {
  success: boolean
  method: "image" | "fetch" | "preconnect" | "timeout"
  /** 总耗时 */
  duration?: number
  /** Time to First Byte */
  ttfb?: number
  /** DNS解析时间（如果可用） */
  dnsTime?: number
  /** 连接时间（如果可用） */
  connectTime?: number
  error?: string
}

/**
 * 方法1：通过Image对象加载测试
 * 
 * 优点：
 * - 不受CORS限制
 * - 兼容性好
 * - 可以测量实际加载时间
 * 
 * 缺点：
 * - 只适用于图片资源
 * - 无法获取详细的网络时序信息
 */
function testWithImage(url: string): Promise<TestResult> {
  return new Promise((resolve) => {
    const img = new Image()
    const startTime = performance.now()

    img.onload = () => {
      const endTime = performance.now()
      const duration = endTime - startTime

      // 尝试从Performance API获取详细时序
      const timingData = getResourceTiming(url)

      resolve({
        success: true,
        method: "image",
        duration,
        ttfb: timingData?.ttfb ?? duration,
        dnsTime: timingData?.dnsTime,
        connectTime: timingData?.connectTime,
      })
    }

    img.onerror = () => {
      // 注意：onerror可能意味着：
      // 1. 网络不可达
      // 2. 资源不存在（404）
      // 3. CORS阻止（较少见于图片）
      // 由于无法区分，统一标记为失败
      resolve({ success: false, method: "image", error: "Image load failed" })
    }

    // 添加时间戳绕过缓存
    const separator = url.includes("?") ? "&" : "?"
    img.src = `${url}${separator}_t=${Date.now()}`
  })
}

/**
 * 方法2：通过Fetch API测试（mode: no-cors）
 * 
 * 优点：
 * - 可测试任何URL
 * - 即使响应被CORS阻止，仍可判断连接是否成功
 * 
 * 缺点：
 * - no-cors模式下无法读取响应内容和状态码
 * - 只能通过"是否抛出网络错误"判断可达性
 * - opaque响应始终返回status=0
 */
function testWithFetch(url: string): Promise<TestResult> {
  return new Promise((resolve) => {
    const startTime = performance.now()

    fetch(url, {
      mode: "no-cors",
      cache: "no-store",
      // 注意：no-cors模式下许多header不可用
    })
      .then(() => {
        const duration = performance.now() - startTime
        // 在no-cors模式下，任何非网络错误的响应都视为"可达"
        // 注意：这包括404、500等HTTP错误
        resolve({
          success: true,
          method: "fetch",
          duration,
          ttfb: duration,
        })
      })
      .catch((error) => {
        // 网络层面的失败（DNS失败、连接拒绝、超时等）
        resolve({
          success: false,
          method: "fetch",
          error: error instanceof Error ? error.message : "Fetch failed",
        })
      })
  })
}

/**
 * 方法3：通过Link Preconnect模拟测试
 * 
 * 这种方法通过创建link[rel=preconnect]元素来触发DNS+TCP+TLS握手，
 * 但浏览器不提供直接的完成回调，需要配合Resource Timing API使用
 * 
 * 优点：
 * - 可以预热连接
 * - 不下载实际资源
 * 
 * 缺点：
 * - 无法直接获取结果
 * - 需要Resource Timing API支持
 */
function testWithPreconnect(hostname: string): Promise<TestResult> {
  return new Promise((resolve) => {
    const startTime = performance.now()
    const link = document.createElement("link")
    link.rel = "preconnect"
    link.href = hostname
    link.crossOrigin = "anonymous"

    let resolved = false
    let timeoutId: ReturnType<typeof setTimeout> | null = null
    let fallbackId: ReturnType<typeof setTimeout> | null = null

    const cleanup = () => {
      if (timeoutId) {
        clearTimeout(timeoutId)
        timeoutId = null
      }
      if (fallbackId) {
        clearTimeout(fallbackId)
        fallbackId = null
      }
      // 安全地移除元素
      try {
        if (link.parentNode === document.head) {
          document.head.removeChild(link)
        }
      } catch {
        // 忽略移除错误
      }
    }

    const safeResolve = (result: TestResult) => {
      if (resolved) return
      resolved = true
      cleanup()
      resolve(result)
    }

    // 设置超时
    timeoutId = setTimeout(() => {
      safeResolve({ success: false, method: "preconnect", error: "Preconnect timeout" })
    }, 5000)

    // 监听加载事件（部分浏览器支持）
    link.onload = () => {
      const duration = performance.now() - startTime
      safeResolve({ success: true, method: "preconnect", duration, connectTime: duration })
    }

    link.onerror = () => {
      safeResolve({ success: false, method: "preconnect", error: "Preconnect failed" })
    }

    document.head.appendChild(link)

    // 备用：如果没有触发onload，使用定时器检查
    fallbackId = setTimeout(() => {
      const duration = performance.now() - startTime
      // 假设连接成功（因为没有触发onerror）
      safeResolve({ success: true, method: "preconnect", duration, connectTime: duration })
    }, 2000)
  })
}

/**
 * 从Resource Timing API获取详细时序信息
 * 
 * PerformanceResourceTiming提供的关键指标：
 * - domainLookupEnd - domainLookupStart = DNS解析时间
 * - connectEnd - connectStart = TCP连接时间
 * - responseStart - requestStart ≈ TTFB
 * 
 * 限制：
 * - 需要Timing-Allow-Origin响应头才能获取跨域资源的详细时序
 * - 否则这些值可能为0
 */
function getResourceTiming(url: string): { ttfb?: number; dnsTime?: number; connectTime?: number } | null {
  if (!performance.getEntriesByType) return null

  const entries = performance.getEntriesByType("resource") as PerformanceResourceTiming[]
  // 查找最近的匹配条目
  const entry = entries.find((e) => url.startsWith(e.name.split("?")[0]) || e.name.startsWith(url.split("?")[0]))

  if (!entry) return null

  return {
    // 如果值为0，可能是跨域限制，不返回
    dnsTime: entry.domainLookupEnd - entry.domainLookupStart > 0
      ? entry.domainLookupEnd - entry.domainLookupStart
      : undefined,
    connectTime: entry.connectEnd - entry.connectStart > 0
      ? entry.connectEnd - entry.connectStart
      : undefined,
    ttfb: entry.responseStart - entry.requestStart > 0
      ? entry.responseStart - entry.requestStart
      : entry.responseStart - entry.startTime > 0
        ? entry.responseStart - entry.startTime
        : undefined,
  }
}

/**
 * 超时Promise
 */
function timeoutPromise(ms: number): Promise<TestResult> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ success: false, method: "timeout", error: `Timeout after ${ms}ms` })
    }, ms)
  })
}

/**
 * 判断延迟等级
 */
export function getLatencyLevel(latency: number | null): "good" | "medium" | "poor" {
  if (latency === null) return "poor"
  if (latency < GOOD_LATENCY_MS) return "good"
  if (latency < DEGRADED_THRESHOLD_MS) return "medium"
  return "poor"
}

/**
 * 测试单个服务
 * 使用多种方法并采用最先成功的结果
 */
export async function testService(service: ServiceConfig): Promise<MonitorResult> {
  const startTime = performance.now()

  try {
    // 并行运行多种测试方法，采用最先成功的结果
    const result = await Promise.race([
      // 主要测试方法
      testWithImage(service.testUrl),
      testWithFetch(service.testUrl),
      // 超时保护
      timeoutPromise(TIMEOUT_MS),
    ])

    const endTime = performance.now()
    const totalTime = endTime - startTime

    if (result.success) {
      // 计算状态：基于延迟判断是否降级
      const status: ServiceStatus = totalTime > DEGRADED_THRESHOLD_MS ? "degraded" : "up"

      return {
        name: service.name,
        category: service.category,
        testUrl: service.testUrl,
        faviconUrl: service.faviconUrl,
        homepage: service.homepage,
        status,
        latency: Math.round(result.duration || totalTime),
        ttfb: result.ttfb ? Math.round(result.ttfb) : null,
        loadTime: Math.round(totalTime),
        dnsTime: result.dnsTime ? Math.round(result.dnsTime) : null,
        connectTime: result.connectTime ? Math.round(result.connectTime) : null,
        method: result.method,
        lastChecked: Date.now(),
      }
    } else {
      // 如果有备用URL，尝试测试
      if (service.fallbackUrls && service.fallbackUrls.length > 0) {
        for (const fallbackUrl of service.fallbackUrls) {
          const fallbackResult = await Promise.race([
            testWithImage(fallbackUrl),
            testWithFetch(fallbackUrl),
            timeoutPromise(5000),
          ])

          if (fallbackResult.success) {
            const fallbackTime = performance.now() - startTime
            return {
              name: service.name,
              category: service.category,
              testUrl: fallbackUrl,
              faviconUrl: service.faviconUrl,
              homepage: service.homepage,
              status: fallbackTime > DEGRADED_THRESHOLD_MS ? "degraded" : "up",
              latency: Math.round(fallbackResult.duration || fallbackTime),
              ttfb: fallbackResult.ttfb ? Math.round(fallbackResult.ttfb) : null,
              loadTime: Math.round(fallbackTime),
              dnsTime: null,
              connectTime: null,
              method: fallbackResult.method,
              lastChecked: Date.now(),
            }
          }
        }
      }

      // 所有方法都失败
      return {
        name: service.name,
        category: service.category,
        testUrl: service.testUrl,
        faviconUrl: service.faviconUrl,
        homepage: service.homepage,
        status: "down",
        latency: null,
        ttfb: null,
        loadTime: null,
        dnsTime: null,
        connectTime: null,
        method: result.method,
        lastChecked: Date.now(),
        error: result.error || "Unable to connect",
      }
    }
  } catch (error) {
    return {
      name: service.name,
      category: service.category,
      testUrl: service.testUrl,
      faviconUrl: service.faviconUrl,
      homepage: service.homepage,
      status: "down",
      latency: null,
      ttfb: null,
      loadTime: null,
      dnsTime: null,
      connectTime: null,
      method: "timeout",
      lastChecked: Date.now(),
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

/**
 * 测试所有服务
 * 使用并发控制避免网络拥塞
 */
export async function testAllServices(
  onProgress?: (result: MonitorResult) => void
): Promise<MonitorResult[]> {
  const results: MonitorResult[] = []

  // 并发数量控制：同时测试3个服务
  // 太高可能导致网络拥塞影响测量准确性
  // 太低会使整体测试时间过长
  const concurrency = 3

  for (let i = 0; i < SERVICES.length; i += concurrency) {
    const batch = SERVICES.slice(i, i + concurrency)
    const batchResults = await Promise.all(batch.map((service) => testService(service)))

    results.push(...batchResults)

    if (onProgress) {
      batchResults.forEach((result) => onProgress(result))
    }
  }

  return results
}

/**
 * 创建初始测试状态
 */
export function createInitialResults(): MonitorResult[] {
  return SERVICES.map((service) => ({
    name: service.name,
    category: service.category,
    testUrl: service.testUrl,
    faviconUrl: service.faviconUrl,
    homepage: service.homepage,
    status: "testing" as ServiceStatus,
    latency: null,
    ttfb: null,
    loadTime: null,
    dnsTime: null,
    connectTime: null,
    method: "timeout" as const,
    lastChecked: Date.now(),
  }))
}

/**
 * 统计摘要
 */
export interface MonitorSummary {
  total: number
  up: number
  degraded: number
  down: number
  testing: number
  avgLatency: number | null
}

export function calculateSummary(results: MonitorResult[]): MonitorSummary {
  const up = results.filter((r) => r.status === "up").length
  const degraded = results.filter((r) => r.status === "degraded").length
  const down = results.filter((r) => r.status === "down").length
  const testing = results.filter((r) => r.status === "testing").length

  const latencies = results.filter((r) => r.latency !== null).map((r) => r.latency as number)
  const avgLatency = latencies.length > 0
    ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length)
    : null

  return { total: results.length, up, degraded, down, testing, avgLatency }
}
