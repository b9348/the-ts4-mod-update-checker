import { useState, useEffect } from 'react'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { AnimatedList, AnimatedListItem } from './ui/animated-list'
import { Eye, EyeOff, Trash2, X } from 'lucide-react'

export interface BlockedMod {
  name: string
  path: string
  size: number
  is_folder: boolean
}

interface ModBlockListProps {
  blockedMods: BlockedMod[]
  onUnblock: (path: string) => void
  onClearAll: () => void
}

export function ModBlockList({ blockedMods, onUnblock, onClearAll }: ModBlockListProps) {
  const [isVisible, setIsVisible] = useState(false)

  if (!isVisible && blockedMods.length === 0) {
    return null
  }

  return (
    <Card className="mt-6 border-orange-200 dark:border-orange-800">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <EyeOff className="h-5 w-5 text-orange-500" />
              已屏蔽的 Mods
            </CardTitle>
            <CardDescription>
              屏蔽 {blockedMods.length} 个 Mods，将不再在主列表中显示
            </CardDescription>
          </div>
          <div className="flex gap-2">
            {blockedMods.length > 0 && (
              <Button
                size="sm"
                variant="outline"
                onClick={onClearAll}
                className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
              >
                <Trash2 className="mr-1 h-4 w-4" />
                清空全部
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsVisible(!isVisible)}
            >
              {isVisible ? (
                <>
                  <X className="mr-1 h-4 w-4" />
                  关闭
                </>
              ) : (
                <>
                  <Eye className="mr-1 h-4 w-4" />
                  查看
                </>
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      {isVisible && (
        <CardContent>
          {blockedMods.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">
              暂无屏蔽的 Mods
            </div>
          ) : (
            <AnimatedList>
              {blockedMods.map((mod, index) => (
                <AnimatedListItem key={mod.path} index={index}>
                  <Card className="border-l-4 border-l-orange-500">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-start gap-3 flex-grow min-w-0">
                          <div className="flex-shrink-0 mt-0.5">
                            {mod.is_folder ? (
                              <EyeOff className="h-5 w-5 text-orange-500" />
                            ) : (
                              <EyeOff className="h-5 w-5 text-orange-400" />
                            )}
                          </div>
                          <div className="flex-grow min-w-0">
                            <p className="font-medium truncate">{mod.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{mod.path}</p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onUnblock(mod.path)}
                          className="flex-shrink-0 ml-2"
                        >
                          <Eye className="mr-1 h-4 w-4" />
                          恢复
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </AnimatedListItem>
              ))}
            </AnimatedList>
          )}
        </CardContent>
      )}
    </Card>
  )
}

// 导出 hook 以便管理屏蔽列表
export function useModBlockList() {
  const STORAGE_KEY = 'blockedModPaths'

  const loadBlockedMods = (): Set<string> => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const paths = JSON.parse(saved) as string[]
        return new Set(paths)
      }
    } catch (err) {
      console.error('加载屏蔽列表失败:', err)
    }
    return new Set()
  }

  const saveBlockedMods = (blockedMods: Set<string>) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(blockedMods)))
    } catch (err) {
      console.error('保存屏蔽列表失败:', err)
    }
  }

  const isBlocked = (path: string, blockedMods: Set<string>): boolean => {
    return blockedMods.has(path)
  }

  return {
    STORAGE_KEY,
    loadBlockedMods,
    saveBlockedMods,
    isBlocked,
  }
}