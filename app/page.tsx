import { WebsiteMonitor } from "@/components/website-monitor"

/**
 * 全球网站监控页面
 * 
 * 纯前端实现，无需后端服务
 * 基于用户当前网络环境进行测试
 */
export default function Home() {
  return (
    <main className="min-h-screen">
      <WebsiteMonitor />
    </main>
  )
}
