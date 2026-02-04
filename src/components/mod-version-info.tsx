import { Calendar, CheckCircle, AlertCircle } from 'lucide-react'
import type { UpdateStatus } from '@/types/mod'

interface ModVersionInfoProps {
  localUpdateDate?: string
  latestUpdateDate?: string
  updateStatus?: UpdateStatus
}

export function ModVersionInfo({
  localUpdateDate,
  latestUpdateDate,
  updateStatus
}: ModVersionInfoProps) {
  if (!localUpdateDate && !latestUpdateDate) {
    return null
  }

  const getBackgroundColor = () => {
    switch (updateStatus) {
      case 'latest':
        return 'bg-green-50 dark:bg-green-900/20'
      case 'outdated':
        return 'bg-orange-50 dark:bg-orange-900/20'
      default:
        return 'bg-blue-50 dark:bg-blue-900/20'
    }
  }

  return (
    <div className={`mt-3 flex flex-col gap-2 text-sm p-2 rounded-md ${getBackgroundColor()}`}>
      {localUpdateDate && (
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">当前版本更新日期:</span>
          <span className="font-semibold">{localUpdateDate}</span>
        </div>
      )}
      {latestUpdateDate && (
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">最新版本更新日期:</span>
          <span className="font-semibold">{latestUpdateDate}</span>
        </div>
      )}
      {updateStatus === 'latest' && (
        <div className="flex items-center gap-1 text-green-700 dark:text-green-300">
          <CheckCircle className="h-4 w-4" />
          <span className="text-xs font-medium">当前版本已是最新</span>
        </div>
      )}
      {updateStatus === 'outdated' && (
        <div className="flex items-center gap-1 text-orange-700 dark:text-orange-300">
          <AlertCircle className="h-4 w-4" />
          <span className="text-xs font-medium">当前版本落后，建议更新</span>
        </div>
      )}
    </div>
  )
}