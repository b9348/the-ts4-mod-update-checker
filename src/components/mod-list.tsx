import { AnimatedList, AnimatedListItem } from '@/components/ui/animated-list'
import { ModListItem } from './mod-list-item'
import type { ModInfo } from '@/types/mod'

interface ModListProps {
  mods: ModInfo[]
  editingUrl: string | null
  tempUrl: string
  onUrlEdit: (modPath: string, url: string) => void
  onUrlSave: (modPath: string, url: string) => void
  onUrlCancel: () => void
  onCheckUpdate: (modPath: string, url: string) => void
  onBlock: (modPath: string) => void
  onOpenFolder: (modPath: string) => void
}

export function ModList({
  mods,
  editingUrl,
  tempUrl,
  onUrlEdit,
  onUrlSave,
  onUrlCancel,
  onCheckUpdate,
  onBlock,
  onOpenFolder
}: ModListProps) {
  if (mods.length === 0) {
    return (
      <div className="p-4 bg-muted rounded-lg text-center">
        <p className="text-muted-foreground">未找到任何 Mod 文件</p>
      </div>
    )
  }

  return (
    <AnimatedList>
      {mods.map((mod, index) => (
        <AnimatedListItem key={mod.path} index={index}>
          <ModListItem
            mod={mod}
            index={index}
            editingUrl={editingUrl}
            tempUrl={tempUrl}
            onUrlEdit={onUrlEdit}
            onUrlSave={onUrlSave}
            onUrlCancel={onUrlCancel}
            onCheckUpdate={onCheckUpdate}
            onBlock={onBlock}
            onOpenFolder={onOpenFolder}
          />
        </AnimatedListItem>
      ))}
    </AnimatedList>
  )
}