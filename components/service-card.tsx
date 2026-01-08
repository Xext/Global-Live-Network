"use client"

import { useState, useEffect } from "react"
import type { MonitorResult } from "@/lib/monitor-service"
import { getLatencyLevel } from "@/lib/monitor-service"
import { Card } from "@/components/ui/card"
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  Clock,
  Zap,
  Globe,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Gauge,
} from "lucide-react"

interface ServiceCardProps {
  result: MonitorResult
}

export function ServiceCard({ result }: ServiceCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [faviconError, setFaviconError] = useState(false)

  // 当 result 改变时重置 favicon 错误状态
  useEffect(() => {
    setFaviconError(false)
  }, [result.faviconUrl])

  const statusConfig = {
    up: {
      icon: CheckCircle2,
      color: "text-emerald-400",
      bgColor: "bg-emerald-500/10",
      borderColor: "border-emerald-500/30",
      pulseColor: "bg-emerald-400",
      label: "Online",
      labelColor: "text-emerald-400",
    },
    degraded: {
      icon: AlertTriangle,
      color: "text-amber-400",
      bgColor: "bg-amber-500/10",
      borderColor: "border-amber-500/30",
      pulseColor: "bg-amber-400",
      label: "Slow",
      labelColor: "text-amber-400",
    },
    down: {
      icon: XCircle,
      color: "text-rose-400",
      bgColor: "bg-rose-500/10",
      borderColor: "border-rose-500/30",
      pulseColor: "bg-rose-400",
      label: "Unreachable",
      labelColor: "text-rose-400",
    },
    testing: {
      icon: Loader2,
      color: "text-slate-400",
      bgColor: "bg-slate-500/10",
      borderColor: "border-slate-500/30",
      pulseColor: "bg-slate-400",
      label: "Testing...",
      labelColor: "text-slate-400",
    },
  }

  const config = statusConfig[result.status]
  const StatusIcon = config.icon
  const latencyLevel = getLatencyLevel(result.latency)

  const latencyColorMap = {
    good: "text-emerald-400",
    medium: "text-amber-400",
    poor: "text-rose-400",
  }

  return (
    <Card
      className={`
        relative overflow-hidden
        bg-gradient-to-br from-slate-900/80 to-slate-900/40
        backdrop-blur-xl
        border ${config.borderColor}
        transition-all duration-300 ease-out
        hover:shadow-lg hover:shadow-black/20
        hover:border-opacity-50
        group
      `}
    >
      {/* 状态指示条 */}
      <div
        className={`
          absolute top-0 left-0 right-0 h-0.5
          ${result.status === "up" ? "bg-gradient-to-r from-emerald-500/0 via-emerald-500 to-emerald-500/0" : ""}
          ${result.status === "degraded" ? "bg-gradient-to-r from-amber-500/0 via-amber-500 to-amber-500/0" : ""}
          ${result.status === "down" ? "bg-gradient-to-r from-rose-500/0 via-rose-500 to-rose-500/0" : ""}
          ${result.status === "testing" ? "bg-gradient-to-r from-slate-500/0 via-slate-500 to-slate-500/0 animate-pulse" : ""}
        `}
      />

      <div className="p-4">
        {/* Header: 名称 + 状态 */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {/* Favicon */}
            <div
              className={`
                w-10 h-10 rounded-xl
                ${config.bgColor}
                flex items-center justify-center
                ring-1 ring-white/5
                transition-transform group-hover:scale-105
              `}
            >
              {result.status !== "testing" ? (
                faviconError ? (
                  <span className={`text-lg font-bold ${config.color}`}>
                    {result.name[0]}
                  </span>
                ) : (
                  <img
                    src={result.faviconUrl}
                    alt={`${result.name}`}
                    className="w-5 h-5 object-contain"
                    onError={() => setFaviconError(true)}
                  />
                )
              ) : (
                <Loader2 className={`w-5 h-5 ${config.color} animate-spin`} />
              )}
            </div>

            <div>
              <h4 className="font-semibold text-slate-100 text-sm leading-tight">
                {result.name}
              </h4>
              <a
                href={result.homepage}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-slate-500 hover:text-slate-400 transition-colors flex items-center gap-1"
              >
                <Globe className="w-3 h-3" />
                {new URL(result.homepage).hostname}
              </a>
            </div>
          </div>

          {/* 状态徽章 */}
          <div
            className={`
              flex items-center gap-1.5 px-2.5 py-1 rounded-full
              ${config.bgColor}
              border border-white/5
            `}
          >
            {/* 脉冲点 */}
            <span className="relative flex h-2 w-2">
              {result.status === "up" && (
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full ${config.pulseColor} opacity-75`}
                />
              )}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${config.pulseColor}`} />
            </span>
            <StatusIcon
              className={`w-3.5 h-3.5 ${config.color} ${result.status === "testing" ? "animate-spin" : ""}`}
            />
          </div>
        </div>

        {/* 主要指标 */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          {/* 状态 */}
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-slate-800/50">
              <Zap className="w-3.5 h-3.5 text-slate-500" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500">Status</p>
              <p className={`text-sm font-medium ${config.labelColor}`}>{config.label}</p>
            </div>
          </div>

          {/* 延迟 */}
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-slate-800/50">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500">Latency</p>
              <p className={`text-sm font-mono font-medium ${latencyColorMap[latencyLevel]}`}>
                {result.latency !== null ? `${result.latency}ms` : "—"}
              </p>
            </div>
          </div>
        </div>

        {/* 延迟条形图 */}
        {result.latency !== null && (
          <div className="mb-3">
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`
                  h-full rounded-full transition-all duration-500 ease-out
                  ${latencyLevel === "good" ? "bg-gradient-to-r from-emerald-500 to-emerald-400" : ""}
                  ${latencyLevel === "medium" ? "bg-gradient-to-r from-amber-500 to-amber-400" : ""}
                  ${latencyLevel === "poor" ? "bg-gradient-to-r from-rose-500 to-rose-400" : ""}
                `}
                style={{
                  width: `${Math.min(100, (result.latency / 5000) * 100)}%`,
                }}
              />
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-[9px] text-slate-600">0ms</span>
              <span className="text-[9px] text-slate-600">5000ms+</span>
            </div>
          </div>
        )}

        {/* 错误信息 */}
        {result.error && (
          <div className="flex items-start gap-2 text-xs text-rose-400/80 p-2.5 bg-rose-500/5 rounded-lg border border-rose-500/10 mb-3">
            <XCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>{result.error}</span>
          </div>
        )}

        {/* 展开详情按钮 */}
        {result.status !== "testing" && result.latency !== null && (
          <>
            <button
              onClick={() => setExpanded(!expanded)}
              className="w-full flex items-center justify-center gap-1 py-1.5 text-xs text-slate-500 hover:text-slate-400 transition-colors"
            >
              {expanded ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  Hide Details
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  Show Details
                </>
              )}
            </button>

            {/* 详细指标 */}
            {expanded && (
              <div className="pt-3 border-t border-slate-800 mt-2 space-y-2 animate-in slide-in-from-top-2 duration-200">
                {result.ttfb !== null && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Gauge className="w-3.5 h-3.5" />
                      TTFB
                      <span className="text-[9px] text-slate-600">(approx.)</span>
                    </span>
                    <span className="font-mono text-slate-300">{result.ttfb}ms</span>
                  </div>
                )}

                {result.loadTime !== null && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Load Time
                    </span>
                    <span className="font-mono text-slate-300">{result.loadTime}ms</span>
                  </div>
                )}

                {result.dnsTime !== null && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5" />
                      DNS Lookup
                    </span>
                    <span className="font-mono text-slate-300">{result.dnsTime}ms</span>
                  </div>
                )}

                {result.connectTime !== null && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5" />
                      Connect
                    </span>
                    <span className="font-mono text-slate-300">{result.connectTime}ms</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-500">Method</span>
                  <span className="font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded text-[10px]">
                    {result.method}
                  </span>
                </div>

                <a
                  href={result.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 w-full py-2 mt-2 text-xs text-slate-400 hover:text-slate-300 bg-slate-800/50 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Visit {result.name}
                </a>
              </div>
            )}
          </>
        )}

        {/* 测试中状态 */}
        {result.status === "testing" && (
          <div className="flex items-center justify-center gap-2 py-2 text-xs text-slate-500">
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
            Running connectivity test
          </div>
        )}
      </div>
    </Card>
  )
}
