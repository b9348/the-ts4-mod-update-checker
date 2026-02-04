import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { File, Folder, EyeOff, FolderOpen } from 'lucide-react'
import { formatFileSize } from '@/lib/formatters'
import { ModUrlEditor, ModUrlHeader } from './mod-url-editor'
import { ModVersionInfo } from './mod-version-info'
import type { ModInfo } from '@/types/mod'

interface ModListItemProps {
  mod: ModInfo
  index: number
  editingUrl: string | null
  tempUrl: string
  onUrlEdit: (modPath: string, url: string) => void
  onUrlSave: (modPath: string, url: string) => void
  onUrlCancel: () => void
  onCheckUpdate: (modPath: string, url: string) => void
  onBlock: (modPath: string) => void
  onOpenFolder: (modPath: string) => void
}

export function ModListItem({
  mod,
  index,
  editingUrl,
  tempUrl,
  onUrlEdit,
  onUrlSave,
  onUrlCancel,
  onCheckUpdate,
  onBlock,
  onOpenFolder
}: ModListItemProps) {
  const [localTempUrl, setLocalTempUrl] = useState(tempUrl)

  const handleEditUrl = (url: string) => {
    onUrlEdit(mod.path, url)
    setLocalTempUrl(url)
  }

  const handleSaveUrl = (url: string) => {
    onUrlSave(mod.path, url)
  }

  const handleCheckUpdate = () => {
    if (mod.sourceUrl) {
      onCheckUpdate(mod.path, mod.sourceUrl)
    }
  }

  const getBorderColor = () => {
    switch (mod.updateStatus) {
      case 'latest':
        return 'border-l-4 border-l-green-500'
      case 'outdated':
        return 'border-l-4 border-l-orange-500'
      default:
        return ''
    }
  }

  return (
    <div>
      <Card className={getBorderColor()}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            {/* 文件图标 */}
            <div className="flex-shrink-0 mt-0.5">
              {mod.is_folder ? (
                <Folder className="h-5 w-5 text-yellow-500" />
              ) : (
                <File className="h-5 w-5 text-blue-500" />
              )}
            </div>

            <div className="flex-grow min-w-0">
              {/* 标题和操作按钮 */}
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium truncate">{mod.name}</p>
                <div className="flex items-center gap-2">
                  <div className="flex-shrink-0 text-sm text-muted-foreground">
                    {formatFileSize(mod.size)}
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onOpenFolder(mod.path)}
                    className="text-muted-foreground hover:text-blue-600"
                    title="打开文件夹"
                  >
                    <FolderOpen className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onBlock(mod.path)}
                    className="text-muted-foreground hover:text-orange-600"
                    title="屏蔽"
                  >
                    <EyeOff className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <p className="text-xs text-muted-foreground truncate">{mod.path}</p>

              {/* 来源 URL 区域 */}
              <div className="mt-3 p-3 bg-muted/50 rounded-md">
                <ModUrlHeader
                  updateStatus={mod.updateStatus}
                  checkingUpdate={mod.checkingUpdate}
                />
                <ModUrlEditor
                  mod={mod}
                  isEditing={editingUrl === mod.path}
                  tempUrl={localTempUrl}
                  onEdit={handleEditUrl}
                  onSave={handleSaveUrl}
                  onCancel={onUrlCancel}
                  onCheckUpdate={handleCheckUpdate}
                />
              </div>

              {/* 版本对比区域 */}
              <ModVersionInfo
                localUpdateDate={mod.localUpdateDate}
                latestUpdateDate={mod.latestUpdateDate}
                updateStatus={mod.updateStatus}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}