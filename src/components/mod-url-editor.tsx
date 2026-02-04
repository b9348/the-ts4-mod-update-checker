import { Button } from '@/components/ui/button'
import { CheckCircle, AlertCircle, RefreshCw } from 'lucide-react'
import type { ModInfo } from '@/types/mod'

interface ModUrlEditorProps {
  mod: ModInfo
  isEditing: boolean
  tempUrl: string
  onEdit: (url: string) => void
  onSave: (url: string) => void
  onCancel: () => void
  onCheckUpdate: () => void
}

export function ModUrlEditor({
  mod,
  isEditing,
  tempUrl,
  onEdit,
  onSave,
  onCancel,
  onCheckUpdate
}: ModUrlEditorProps) {
  if (isEditing) {
    return (
      <div className="flex items-center gap-2">
        <input
          type="url"
          value={tempUrl}
          onChange={(e) => onEdit(e.target.value)}
          placeholder="输入来源 URL..."
          className="flex-1 px-3 py-1.5 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
          autoFocus
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              onSave(tempUrl)
            } else if (e.key === 'Escape') {
              onCancel()
            }
          }}
        />
        <Button size="sm" variant="default" onClick={() => onSave(tempUrl)}>
          保存
        </Button>
        <Button size="sm" variant="outline" onClick={onCancel}>
          取消
        </Button>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {mod.sourceUrl ? (
        <>
          <a
            href={mod.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 underline truncate"
          >
            {mod.sourceUrl}
          </a>
          <Button size="sm" variant="ghost" onClick={() => onEdit(mod.sourceUrl || '')}>
            编辑
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={onCheckUpdate}
            disabled={mod.checkingUpdate}
          >
            {mod.checkingUpdate ? (
              <>
                <RefreshCw className="mr-1 h-3 w-3 animate-spin" />
                检查中
              </>
            ) : (
              '检查更新'
            )}
          </Button>
        </>
      ) : (
        <>
          <span className="text-sm text-muted-foreground">未设置来源 URL</span>
          <Button size="sm" variant="outline" onClick={() => onEdit('')}>
            设置
          </Button>
        </>
      )}
    </div>
  )
}

interface ModUrlHeaderProps {
  updateStatus?: 'latest' | 'outdated' | 'unknown'
  checkingUpdate?: boolean
}

export function ModUrlHeader({ updateStatus, checkingUpdate }: ModUrlHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-2">
      <span className="text-xs font-medium text-muted-foreground">来源 URL</span>
      <div className="flex items-center gap-1">
        {updateStatus === 'latest' && <CheckCircle className="h-4 w-4 text-green-500" />}
        {updateStatus === 'outdated' && <AlertCircle className="h-4 w-4 text-orange-500" />}
        {checkingUpdate && <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />}
      </div>
    </div>
  )
}