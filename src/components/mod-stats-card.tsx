import { CardHeader } from '@/components/ui/card'
import { SpotlightCard } from '@/components/ui/spotlight-card'
import { FolderOpen, CheckCircle, AlertCircle, EyeOff } from 'lucide-react'
import type { ModInfo } from '@/types/mod'

interface ModStatsCardProps {
  totalMods: number
  latestMods: number
  outdatedMods: number
  blockedMods: number
}

export function ModStatsCard({
  totalMods,
  latestMods,
  outdatedMods,
  blockedMods
}: ModStatsCardProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
      <SpotlightCard>
        <CardHeader className="pb-3">
          <h3 className="text-sm font-medium text-muted-foreground">
            总 Mods 数量
          </h3>
          <div className="flex items-center justify-between">
            <div className="text-3xl font-bold">{totalMods}</div>
            <FolderOpen className="h-5 w-5 text-blue-500" />
          </div>
        </CardHeader>
      </SpotlightCard>

      <SpotlightCard>
        <CardHeader className="pb-3">
          <h3 className="text-sm font-medium text-muted-foreground">
            最新版本
          </h3>
          <div className="flex items-center justify-between">
            <div className="text-3xl font-bold">{latestMods}</div>
            <CheckCircle className="h-5 w-5 text-green-500" />
          </div>
        </CardHeader>
      </SpotlightCard>

      <SpotlightCard>
        <CardHeader className="pb-3">
          <h3 className="text-sm font-medium text-muted-foreground">
            需要更新
          </h3>
          <div className="flex items-center justify-between">
            <div className="text-3xl font-bold">{outdatedMods}</div>
            <AlertCircle className="h-5 w-5 text-orange-500" />
          </div>
        </CardHeader>
      </SpotlightCard>

      <SpotlightCard className="cursor-pointer hover:shadow-lg transition-shadow">
        <CardHeader className="pb-3">
          <h3 className="text-sm font-medium text-muted-foreground">
            已屏蔽
          </h3>
          <div className="flex items-center justify-between">
            <div className="text-3xl font-bold">{blockedMods}</div>
            <EyeOff className="h-5 w-5 text-orange-500" />
          </div>
        </CardHeader>
      </SpotlightCard>
    </div>
  )
}