import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { ChevronRight, ChevronDown, File, Folder, FolderOpen, EyeOff, ExternalLink, RefreshCw, Globe } from 'lucide-react'
import { formatFileSize } from '@/lib/formatters'
import { ModUrlEditor, ModUrlHeader } from './mod-url-editor'
import { ModVersionInfo } from './mod-version-info'
import type { ModInfo } from '@/types/mod'

export interface ModTreeNode {
  name: string
  path: string
  size: number
  is_folder: boolean
  children?: ModTreeNode[]
  modData?: ModInfo
  // 文件夹级别的属性
  sourceUrl?: string
  updateStatus?: 'latest' | 'outdated' | 'unknown'
  latestUpdateDate?: string
  checkingUpdate?: boolean
}

interface ModTreeProps {
  treeData: ModTreeNode[]
  editingUrl: string | null
  tempUrl: string
  allExpanded: boolean
  onUrlEdit: (modPath: string, url: string) => void
  onUrlSave: (modPath: string, url: string) => void
  onUrlCancel: () => void
  onCheckUpdate: (modPath: string, url: string) => void
  onBlock: (modPath: string) => void
  onOpenFolder: (modPath: string) => void
}

// 子组件：文件夹节点
function FolderNode({
  node,
  editingUrl,
  tempUrl,
  allExpanded,
  level = 1,
  onUrlEdit,
  onUrlSave,
  onUrlCancel,
  onCheckUpdate,
  onBlock,
  onOpenFolder,
  renderChildren
}: {
  node: ModTreeNode
  editingUrl: string | null
  tempUrl: string
  allExpanded: boolean
  level?: number
  onUrlEdit: (modPath: string, url: string) => void
  onUrlSave: (modPath: string, url: string) => void
  onUrlCancel: () => void
  onCheckUpdate: (modPath: string, url: string) => void
  onBlock: (modPath: string) => void
  onOpenFolder: (modPath: string) => void
  renderChildren: () => React.ReactNode
}) {
  const [localTempUrl, setLocalTempUrl] = useState(tempUrl)
  const [isOpen, setIsOpen] = useState(allExpanded)

  // 监听 allExpanded 的变化
  useEffect(() => {
    setIsOpen(allExpanded)
  }, [allExpanded])

  const handleEditUrl = (url: string) => {
    onUrlEdit(node.path, url)
    setLocalTempUrl(url)
  }

  const handleSaveUrl = (url: string) => {
    onUrlSave(node.path, url)
  }

  const handleCheckUpdate = () => {
    if (node.sourceUrl) {
      onCheckUpdate(node.path, node.sourceUrl)
    }
  }

  const getBorderColor = () => {
    switch (node.updateStatus) {
      case 'latest':
        return 'border-l-4 border-l-green-500'
      case 'outdated':
        return 'border-l-4 border-l-orange-500'
      default:
        return ''
    }
  }

  const getStatusBadge = () => {
    if (!node.updateStatus) return null
    return (
      <span className={`text-xs px-2 py-0.5 rounded-full ${
        node.updateStatus === 'latest'
          ? 'bg-green-500/10 text-green-600 dark:text-green-400'
          : 'bg-orange-500/10 text-orange-600 dark:text-orange-400'
      }`}>
        {node.updateStatus === 'latest' ? '最新' : '需更新'}
      </span>
    )
  }

  return (
    <Collapsible key={node.path} open={isOpen} onOpenChange={setIsOpen} className="w-full">
      <Card className={`${getBorderColor()} hover:shadow-md transition-shadow`}>
        <CardContent className="p-3">
          <div
            className="group hover:bg-accent rounded-md cursor-pointer w-full flex items-center justify-between gap-2 py-2 px-3 transition-colors"
            onClick={() => setIsOpen(!isOpen)}
          >
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <ChevronRight className={`h-4 w-4 flex-shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`} />
              <Folder className="h-5 w-5 text-yellow-500 flex-shrink-0" />
              <span className="text-xs text-muted-foreground font-mono flex-shrink-0">L{level}</span>
              <span className="font-medium truncate">{node.name}</span>
              {getStatusBadge()}
            </div>
            <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              {node.sourceUrl && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={(e) => {
                    e.stopPropagation()
                    window.open(node.sourceUrl, '_blank')
                  }}
                  title="打开来源链接"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={(e) => {
                  e.stopPropagation()
                  onOpenFolder(node.path)
                }}
                title="打开文件夹"
              >
                <FolderOpen className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={(e) => {
                  e.stopPropagation()
                  onBlock(node.path)
                }}
                title="屏蔽"
              >
                <EyeOff className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {/* 文件夹的 URL 编辑区域 */}
          {node.sourceUrl || editingUrl === node.path ? (
            <div className="mt-2 ml-9 p-3 bg-muted/50 rounded-md">
              <ModUrlHeader
                updateStatus={node.updateStatus}
                checkingUpdate={node.checkingUpdate}
              />
              <ModUrlEditor
                mod={{
                  name: node.name,
                  path: node.path,
                  size: node.size,
                  is_folder: true,
                  sourceUrl: node.sourceUrl,
                  localUpdateDate: node.modData?.localUpdateDate,
                  latestUpdateDate: node.latestUpdateDate,
                  updateStatus: node.updateStatus,
                  checkingUpdate: node.checkingUpdate,
                }}
                isEditing={editingUrl === node.path}
                tempUrl={localTempUrl}
                onEdit={handleEditUrl}
                onSave={handleSaveUrl}
                onCancel={onUrlCancel}
                onCheckUpdate={handleCheckUpdate}
              />
              {node.latestUpdateDate && (
                <ModVersionInfo
                  localUpdateDate={node.modData?.localUpdateDate}
                  latestUpdateDate={node.latestUpdateDate}
                  updateStatus={node.updateStatus}
                />
              )}
            </div>
          ) : (
            <div className="mt-2 ml-9">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-muted-foreground"
                onClick={(e) => {
                  e.stopPropagation()
                  handleEditUrl('')
                }}
              >
                <Globe className="h-4 w-4 mr-2" />
                配置更新来源 URL
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      <CollapsibleContent className="ml-4 mt-2">
        {renderChildren()}
      </CollapsibleContent>
    </Collapsible>
  )
}

// 子组件：文件节点
function FileNode({
  node,
  editingUrl,
  tempUrl,
  onUrlEdit,
  onUrlSave,
  onUrlCancel,
  onCheckUpdate,
  onBlock,
  onOpenFolder
}: {
  node: ModTreeNode
  editingUrl: string | null
  tempUrl: string
  onUrlEdit: (modPath: string, url: string) => void
  onUrlSave: (modPath: string, url: string) => void
  onUrlCancel: () => void
  onCheckUpdate: (modPath: string, url: string) => void
  onBlock: (modPath: string) => void
  onOpenFolder: (modPath: string) => void
}) {
  const [localTempUrl, setLocalTempUrl] = useState(tempUrl)

  const handleEditUrl = (url: string) => {
    onUrlEdit(node.path, url)
    setLocalTempUrl(url)
  }

  const handleSaveUrl = (url: string) => {
    onUrlSave(node.path, url)
  }

  const handleCheckUpdate = () => {
    if (node.sourceUrl) {
      onCheckUpdate(node.path, node.sourceUrl)
    }
  }

  const getBorderColor = () => {
    switch (node.updateStatus) {
      case 'latest':
        return 'border-l-4 border-l-green-500'
      case 'outdated':
        return 'border-l-4 border-l-orange-500'
      default:
        return ''
    }
  }

  const getStatusBadge = () => {
    if (!node.updateStatus) return null
    return (
      <span className={`text-xs px-2 py-0.5 rounded-full ${
        node.updateStatus === 'latest'
          ? 'bg-green-500/10 text-green-600 dark:text-green-400'
          : 'bg-orange-500/10 text-orange-600 dark:text-orange-400'
      }`}>
        {node.updateStatus === 'latest' ? '最新' : '需更新'}
      </span>
    )
  }

  return (
    <Card key={node.path} className={`${getBorderColor()} hover:shadow-sm transition-shadow`}>
      <CardContent className="p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <File className="h-4 w-4 text-blue-500 flex-shrink-0" />
            <span className="text-sm truncate">{node.name}</span>
            {getStatusBadge()}
            <span className="text-xs text-muted-foreground flex-shrink-0">
              {formatFileSize(node.size)}
            </span>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
            {node.sourceUrl && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={(e) => {
                  e.stopPropagation()
                  window.open(node.sourceUrl, '_blank')
                }}
                title="打开来源链接"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={(e) => {
                e.stopPropagation()
                onOpenFolder(node.path)
              }}
              title="打开文件夹"
            >
              <FolderOpen className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={(e) => {
                e.stopPropagation()
                onBlock(node.path)
              }}
              title="屏蔽"
            >
              <EyeOff className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* 文件的 URL 编辑区域 */}
        {node.sourceUrl || editingUrl === node.path ? (
          <div className="mt-2 p-3 bg-muted/50 rounded-md">
            <ModUrlHeader
              updateStatus={node.updateStatus}
              checkingUpdate={node.checkingUpdate}
            />
            <ModUrlEditor
              mod={{
                name: node.name,
                path: node.path,
                size: node.size,
                is_folder: false,
                sourceUrl: node.sourceUrl,
                localUpdateDate: node.modData?.localUpdateDate,
                latestUpdateDate: node.latestUpdateDate,
                updateStatus: node.updateStatus,
                checkingUpdate: node.checkingUpdate,
              }}
              isEditing={editingUrl === node.path}
              tempUrl={localTempUrl}
              onEdit={handleEditUrl}
              onSave={handleSaveUrl}
              onCancel={onUrlCancel}
              onCheckUpdate={handleCheckUpdate}
            />
            {node.latestUpdateDate && (
              <ModVersionInfo
                localUpdateDate={node.modData?.localUpdateDate}
                latestUpdateDate={node.latestUpdateDate}
                updateStatus={node.updateStatus}
              />
            )}
          </div>
        ) : (
          <div className="mt-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start text-muted-foreground"
              onClick={(e) => {
                e.stopPropagation()
                handleEditUrl('')
              }}
            >
              <Globe className="h-4 w-4 mr-2" />
              配置更新来源 URL
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function ModTree({
  treeData,
  editingUrl,
  tempUrl,
  allExpanded,
  onUrlEdit,
  onUrlSave,
  onUrlCancel,
  onCheckUpdate,
  onBlock,
  onOpenFolder,
}: ModTreeProps) {
  const renderItem = (node: ModTreeNode, index: number, level: number = 1): React.ReactNode => {
    if (node.is_folder && node.children) {
      return (
        <FolderNode
          key={node.path}
          node={node}
          editingUrl={editingUrl}
          tempUrl={tempUrl}
          allExpanded={allExpanded}
          level={level}
          onUrlEdit={onUrlEdit}
          onUrlSave={onUrlSave}
          onUrlCancel={onUrlCancel}
          onCheckUpdate={onCheckUpdate}
          onBlock={onBlock}
          onOpenFolder={onOpenFolder}
          renderChildren={() => (
            <div className="flex flex-col gap-2">
              {node.children!.map((child, childIndex) => renderItem(child, childIndex, level + 1))}
            </div>
          )}
        />
      )
    }

    return (
      <div key={node.path} className="group">
        <FileNode
          node={node}
          editingUrl={editingUrl}
          tempUrl={tempUrl}
          onUrlEdit={onUrlEdit}
          onUrlSave={onUrlSave}
          onUrlCancel={onUrlCancel}
          onCheckUpdate={onCheckUpdate}
          onBlock={onBlock}
          onOpenFolder={onOpenFolder}
        />
      </div>
    )
  }

  if (treeData.length === 0) {
    return (
      <div className="p-8 bg-muted/50 rounded-lg text-center">
        <FolderOpen className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
        <p className="text-muted-foreground">未找到任何 Mod 文件</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {treeData.map((item, index) => renderItem(item, index, 1))}
    </div>
  )
}

// 工具函数：将平铺的 ModInfo 数组转换为树形结构
// modsPath 参数用于确定从哪个文件夹开始构建树（通常是 Mods 文件夹）
export function buildModTree(
  mods: ModInfo[],
  modsPath?: string,
  sortSettings?: { option: 'name' | 'date' | 'size'; order: 'asc' | 'desc' }
): ModTreeNode[] {
  const tree: ModTreeNode[] = []
  const pathMap = new Map<string, ModTreeNode>()
  const pathToParent = new Map<string, string>()

  // 如果提供了 modsPath，提取路径前缀用于构建相对路径
  let pathPrefix = ''
  if (modsPath) {
    // 标准化路径分隔符
    const normalizedModsPath = modsPath.replace(/\\/g, '/')
    pathPrefix = normalizedModsPath.endsWith('/') ? normalizedModsPath : normalizedModsPath + '/'
  }

  // 排序函数
  const sortNodes = (nodes: ModTreeNode[]) => {
    if (!sortSettings) return nodes

    return [...nodes].sort((a, b) => {
      let comparison = 0

      switch (sortSettings.option) {
        case 'name':
          comparison = a.name.localeCompare(b.name, 'zh-CN')
          break
        case 'date':
          const dateA = a.modData?.localUpdateDate || ''
          const dateB = b.modData?.localUpdateDate || ''
          comparison = dateA.localeCompare(dateB)
          break
        case 'size':
          comparison = a.size - b.size
          break
      }

      return sortSettings.order === 'asc' ? comparison : -comparison
    })
  }

  // 首先创建所有节点的映射
  mods.forEach((mod) => {
    // 标准化路径
    const normalizedPath = mod.path.replace(/\\/g, '/')

    // 计算相对于 Mods 文件夹的路径
    let relativePath = normalizedPath
    if (pathPrefix) {
      if (normalizedPath.startsWith(pathPrefix)) {
        relativePath = normalizedPath.substring(pathPrefix.length)
      } else {
        // 如果路径不以 modsPath 开头，跳过该 mod
        return
      }
    }

    const pathParts = relativePath.split('/').filter(p => p.length > 0)
    let currentLevel = tree
    let currentPath = ''
    let parentPath = ''

    // 构建完整路径用于映射
    let fullPath = pathPrefix ? pathPrefix.substring(0, pathPrefix.length - 1) : ''

    pathParts.forEach((part, index) => {
      const isLast = index === pathParts.length - 1
      currentPath = currentPath ? `${currentPath}/${part}` : part
      fullPath = fullPath ? `${fullPath}/${part}` : part

      if (!pathMap.has(fullPath)) {
        const node: ModTreeNode = {
          name: part,
          path: isLast ? mod.path : fullPath, // 文件节点使用原始路径，文件夹使用标准化路径
          size: isLast ? mod.size : 0,
          is_folder: !isLast,
          children: isLast ? undefined : [],
          sourceUrl: isLast ? mod.sourceUrl : undefined,
          updateStatus: isLast ? mod.updateStatus : undefined,
          latestUpdateDate: isLast ? mod.latestUpdateDate : undefined,
          checkingUpdate: isLast ? mod.checkingUpdate : undefined,
          modData: isLast ? mod : undefined,
        }
        pathMap.set(fullPath, node)
        pathToParent.set(fullPath, parentPath ? (pathPrefix ? `${pathPrefix}${parentPath}` : parentPath) : '')
        currentLevel.push(node)
      } else {
        // 更新已存在节点的信息
        const existingNode = pathMap.get(fullPath)!
        if (isLast) {
          existingNode.size = mod.size
          existingNode.modData = mod
          existingNode.sourceUrl = mod.sourceUrl
          existingNode.updateStatus = mod.updateStatus
          existingNode.latestUpdateDate = mod.latestUpdateDate
          existingNode.checkingUpdate = mod.checkingUpdate
        } else {
          // 如果已存在的节点是文件节点，但需要变成文件夹节点
          if (!existingNode.is_folder) {
            existingNode.is_folder = true
            existingNode.children = []
          }
        }
      }

      if (!isLast) {
        parentPath = currentPath
        const node = pathMap.get(fullPath)!
        // 确保 children 存在
        if (!node.children) {
          node.children = []
        }
        currentLevel = node.children!
      }
    })
  })

  // 为文件夹设置 localUpdateDate（使用子文件中最新的 localUpdateDate）
  mods.forEach((mod) => {
    if (mod.localUpdateDate) {
      const normalizedPath = mod.path.replace(/\\/g, '/')
      let currentPath = normalizedPath

      // 向上查找所有父文件夹，更新它们的 localUpdateDate
      while (true) {
        const parentPath = pathToParent.get(currentPath)
        if (!parentPath) break

        const parentNode = pathMap.get(parentPath)
        if (parentNode && parentNode.is_folder) {
          // 如果文件夹没有 localUpdateDate，或者子文件的 localUpdateDate 更新，则更新
          if (!parentNode.modData?.localUpdateDate ||
              new Date(mod.localUpdateDate) > new Date(parentNode.modData.localUpdateDate)) {
            parentNode.modData = {
              ...parentNode.modData,
              localUpdateDate: mod.localUpdateDate
            } as any
          }
        }

        currentPath = parentPath
      }
    }
  })

  // 递归排序整个树
  const sortTreeRecursive = (nodes: ModTreeNode[]): ModTreeNode[] => {
    const sorted = sortNodes(nodes)
    sorted.forEach(node => {
      if (node.children && node.children.length > 0) {
        node.children = sortTreeRecursive(node.children)
      }
    })
    return sorted
  }

  return sortTreeRecursive(tree)
}
