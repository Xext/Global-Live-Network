"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import {
  type MonitorResult,
  type ServiceCategory,
  SERVICES,
  testAllServices,
  createInitialResults,
  calculateSummary,
} from "@/lib/monitor-service"
import { ServiceCard } from "./service-card"
import { Button } from "@/components/ui/button"
import {
  RefreshCw,
  Activity,
  AlertTriangle,
  Info,
  Wifi,
  WifiOff,
  Clock,
  Gauge,
  Globe,
  Sparkles,
  Bot,
  Video,
  Search,
  ChevronDown,
  Timer,
  Zap,
} from "lucide-react"

const AUTO_REFRESH_INTERVAL = 60000 // 60 seconds
const CATEGORY_ICONS: Record<ServiceCategory, typeof Bot> = {
  AI: Bot,
  "Video/Music": Video,
  "Search/Infrastructure": Search,
}

const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  AI: "AI Services",
  "Video/Music": "Video & Music",
  "Search/Infrastructure": "Search & Infrastructure",
}

export function WebsiteMonitor() {
  const [results, setResults] = useState<MonitorResult[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [countdown, setCountdown] = useState(60)
  const countdownRef = useRef<NodeJS.Timeout | null>(null)

  const runTests = useCallback(async () => {
    setIsLoading(true)
    setResults(createInitialResults())

    await testAllServices((result) => {
      setResults((prev) => {
        const index = prev.findIndex((r) => r.name === result.name)
        if (index !== -1) {
          const newResults = [...prev]
          newResults[index] = result
          return newResults
        }
        return prev
      })
    })

    setLastUpdate(new Date())
    setIsLoading(false)
    setCountdown(60)
  }, [])

  // 初始加载
  useEffect(() => {
    runTests()
  }, [runTests])

  // 自动刷新
  useEffect(() => {
    if (!autoRefresh) return

    const interval = setInterval(() => {
      runTests()
    }, AUTO_REFRESH_INTERVAL)

    return () => clearInterval(interval)
  }, [autoRefresh, runTests])

  // 倒计时
  useEffect(() => {
    if (!autoRefresh || isLoading) return

    countdownRef.current = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 60))
    }, 1000)

    return () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current)
      }
    }
  }, [autoRefresh, isLoading])

  const summary = calculateSummary(results)

  const categorizedResults: Record<ServiceCategory, MonitorResult[]> = {
    AI: results.filter((r) => r.category === "AI"),
    "Video/Music": results.filter((r) => r.category === "Video/Music"),
    "Search/Infrastructure": results.filter((r) => r.category === "Search/Infrastructure"),
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-slate-100">
      {/* 背景装饰 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* 网格背景 */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
          }}
        />
        {/* 渐变光晕 */}
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[100px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#0a0a0f]/80 border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Title */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-50" />
                <div className="relative w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                  <Activity className="w-5 h-5 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-lg font-bold bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">
                  Is it fast?
                </h1>
                <p className="text-xs text-slate-500 hidden sm:block">
                  Global Website Monitor & Real-time connectivity from your
                  network
                </p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-3">
              {/* 自动刷新开关 */}
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-900/50 rounded-lg border border-slate-800">
                <Timer className="w-3.5 h-3.5 text-slate-500" />
                <button
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className={`text-xs font-medium transition-colors ${
                    autoRefresh ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                >
                  {autoRefresh
                    ? `Next refresh: ${countdown}s`
                    : 'Auto-refresh off'}
                </button>
              </div>

              {/* 最后更新时间 */}
              {lastUpdate && (
                <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock className="w-3.5 h-3.5" />
                  {lastUpdate.toLocaleTimeString()}
                </div>
              )}

              {/* 刷新按钮 */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => runTests()}
                disabled={isLoading}
                className="gap-2 bg-slate-900/50 border-slate-700 hover:bg-slate-800 hover:border-slate-600"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
                />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 重要提示 */}
        <div className="mb-8 p-4 rounded-2xl bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 border border-slate-800/50 backdrop-blur-sm">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-blue-500/10 shrink-0">
              <Info className="w-5 h-5 text-blue-400" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-slate-200">
                Important Information
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                All test results are measured from{' '}
                <span className="text-blue-400 font-medium">
                  your current network environment
                </span>
                . Results do not represent global availability. This tool does
                not use proxies, VPNs, or accelerators. No user data is
                collected or transmitted.
              </p>
            </div>
          </div>
        </div>

        {/* 统计概览 */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {/* 总服务数 */}
          <div className="col-span-2 lg:col-span-1 relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative p-4 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">
                    Total Services
                  </p>
                  <p className="text-3xl font-bold mt-1 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    {summary.total}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10">
                  <Globe className="w-6 h-6 text-blue-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Online */}
          <div className="relative group">
            <div className="absolute inset-0 bg-emerald-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative p-4 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">
                    Online
                  </p>
                  <p className="text-3xl font-bold mt-1 text-emerald-400">
                    {summary.up}
                  </p>
                </div>
                <div className="relative">
                  <div className="absolute inset-0 bg-emerald-400 rounded-full animate-ping opacity-20" />
                  <div className="relative w-4 h-4 rounded-full bg-emerald-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Degraded */}
          <div className="relative group">
            <div className="absolute inset-0 bg-amber-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative p-4 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">
                    Slow
                  </p>
                  <p className="text-3xl font-bold mt-1 text-amber-400">
                    {summary.degraded}
                  </p>
                </div>
                <AlertTriangle className="w-6 h-6 text-amber-400 opacity-50" />
              </div>
            </div>
          </div>

          {/* Down */}
          <div className="relative group">
            <div className="absolute inset-0 bg-rose-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative p-4 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">
                    Unreachable
                  </p>
                  <p className="text-3xl font-bold mt-1 text-rose-400">
                    {summary.down}
                  </p>
                </div>
                <WifiOff className="w-6 h-6 text-rose-400 opacity-50" />
              </div>
            </div>
          </div>

          {/* 平均延迟 */}
          <div className="relative group">
            <div className="absolute inset-0 bg-cyan-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative p-4 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">
                    Avg Latency
                  </p>
                  <p className="text-3xl font-bold mt-1 text-cyan-400">
                    {summary.avgLatency !== null
                      ? `${summary.avgLatency}`
                      : '—'}
                    <span className="text-lg font-normal text-slate-500">
                      {summary.avgLatency !== null ? 'ms' : ''}
                    </span>
                  </p>
                </div>
                <Gauge className="w-6 h-6 text-cyan-400 opacity-50" />
              </div>
            </div>
          </div>
        </div>

        {/* 按类别展示服务 */}
        {(
          Object.entries(categorizedResults) as [
            ServiceCategory,
            MonitorResult[]
          ][]
        ).map(([category, categoryResults]) => {
          const CategoryIcon = CATEGORY_ICONS[category];
          const categoryLabel = CATEGORY_LABELS[category];
          const categoryUp = categoryResults.filter(
            (r) => r.status === 'up'
          ).length;
          const categoryTotal = categoryResults.length;

          return (
            <section key={category} className="mb-10">
              {/* 类别标题 */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-slate-800/50 border border-slate-700/50">
                    <CategoryIcon className="w-5 h-5 text-slate-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-200">
                      {categoryLabel}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {categoryUp}/{categoryTotal} accessible
                    </p>
                  </div>
                </div>
              </div>

              {/* 服务卡片网格 */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categoryResults.map((result) => (
                  <ServiceCard key={result.name} result={result} />
                ))}
              </div>
            </section>
          );
        })}

        {/* 技术说明 */}
        <section className="mt-16 mb-8">
          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-xl bg-slate-800/50">
                <Sparkles className="w-5 h-5 text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-200">
                Technical Information
              </h3>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* 左列 */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400" />
                    Detection Methods
                  </h4>
                  <ul className="text-xs text-slate-500 space-y-1.5 ml-6">
                    <li>
                      <code className="text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                        Image Loading
                      </code>{' '}
                      — Load favicon/image to verify reachability
                    </li>
                    <li>
                      <code className="text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                        Fetch API (no-cors)
                      </code>{' '}
                      — Test connectivity without reading response
                    </li>
                    <li>
                      <code className="text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                        Resource Timing API
                      </code>{' '}
                      — Collect detailed timing metrics when available
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                    <Gauge className="w-4 h-4 text-cyan-400" />
                    Metrics Explained
                  </h4>
                  <ul className="text-xs text-slate-500 space-y-1.5 ml-6">
                    <li>
                      <strong className="text-slate-400">Latency</strong> —
                      Approximate total time (DNS + TCP + TLS + HTTP roundtrip)
                    </li>
                    <li>
                      <strong className="text-slate-400">TTFB</strong> — Time to
                      First Byte (approximate, user-perceived)
                    </li>
                    <li>
                      <strong className="text-slate-400">Load Time</strong> —
                      Total resource load duration
                    </li>
                  </ul>
                </div>
              </div>

              {/* 右列 */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    Status Thresholds
                  </h4>
                  <ul className="text-xs text-slate-500 space-y-1.5 ml-6">
                    <li>
                      <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 mr-2" />
                      <strong className="text-emerald-400">Online</strong> —
                      Response within 3000ms
                    </li>
                    <li>
                      <span className="inline-block w-2 h-2 rounded-full bg-amber-400 mr-2" />
                      <strong className="text-amber-400">Slow</strong> —
                      Response exceeds 3000ms
                    </li>
                    <li>
                      <span className="inline-block w-2 h-2 rounded-full bg-rose-400 mr-2" />
                      <strong className="text-rose-400">Unreachable</strong> —
                      Timeout (10s) or connection failed
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                    <Info className="w-4 h-4 text-blue-400" />
                    Browser Limitations
                  </h4>
                  <ul className="text-xs text-slate-500 space-y-1.5 ml-6">
                    <li>Cannot read HTTP status codes (CORS restriction)</li>
                    <li>
                      Cannot perform ICMP Ping (not supported in browsers)
                    </li>
                    <li>Detailed timing requires Timing-Allow-Origin header</li>
                    <li>Results affected by CDN caching and local network</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* 免责声明 */}
            <div className="mt-6 pt-6 border-t border-slate-800">
              <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">
                Disclaimer
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                This monitoring tool operates entirely in your browser. All
                measurements reflect{' '}
                <strong className="text-slate-400">
                  your current network environment and geographic location
                </strong>
                . Results may differ from other locations or networks. This tool
                does not claim to represent the actual uptime or global
                availability of any service. No warranty is provided. For
                production monitoring, please use dedicated infrastructure
                monitoring services.
              </p>
            </div>
          </div>
        </section>

        {/* 页脚 */}
        <footer className="text-center py-8 border-t border-slate-800/50">
          <p className="text-xs text-slate-600">
            Pure frontend implementation • No backend required • No data
            collection
          </p>
          <p className="text-xs text-slate-700 mt-2">
            Built with{' '}
            <span className="text-slate-500">
              Web Performance API + Resource Timing
            </span>
          </p>
        </footer>
      </main>
    </div>
  );
}
