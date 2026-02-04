import { useEffect, useState, useMemo } from 'react'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AnimatedBackground } from '@/components/ui/animated-background'
import { SpotlightCard } from '@/components/ui/spotlight-card'
import { ModBlockList, type BlockedMod } from '@/components/mod-block-list'
import { ModStatsCard } from '@/components/mod-stats-card'
import { Sims4VersionCard } from '@/components/sims4-version-card'
import { ModTree, buildModTree } from '@/components/mod-tree'
import { ControlBar, ModListHeader } from '@/components/control-bar'
import { ErrorAlert } from '@/components/error-alert'
import { useApp } from '@/hooks/useApp'
import { ArrowUpDown, ChevronDown, ChevronUp, Plus, Minus } from 'lucide-react'

function App() {
  const app = useApp()
  const [editingUrl, setEditingUrl] = useState<string | null>(null)
  const [tempUrl, setTempUrl] = useState<string>('')
  const [allExpanded, setAllExpanded] = useState(true)
  const [sortLabel, setSortLabel] = useState<string>('')

  // 应用启动时初始化
  useEffect(() => {
    app.initialize()
  }, [app.initialize])

  // 将 mods 转换为树形结构
  const treeData = useMemo(() => {
    if (!app.scanResult) return []
    return buildModTree(app.visibleMods, app.scanResult.path, app.sortSettings)
  }, [app.scanResult, app.visibleMods, app.sortSettings])

  const handleUrlEdit = (modPath: string, url: string) => {
    setEditingUrl(modPath)
    setTempUrl(url)
  }

  const handleUrlSave = (modPath: string, url: string) => {
    app.saveModUrl(modPath, url)
    setEditingUrl(null)
  }

  const handleUrlCancel = () => {
    setEditingUrl(null)
  }

  const handleToggleExpand = () => {
    setAllExpanded(!allExpanded)
  }

  const handleToggleSort = () => {
    const label = app.toggleSort()
    setSortLabel(label)
    // 3秒后清除标签
    setTimeout(() => setSortLabel(''), 3000)
  }

  const handleReverseSort = () => {
    const label = app.reverseSortOrder()
    setSortLabel(label)
    // 3秒后清除标签
    setTimeout(() => setSortLabel(''), 3000)
  }

  return (
    <AnimatedBackground>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* 悬浮按钮 */}
        <div className="fixed bottom-6 right-6 flex flex-col gap-2 z-50">
          {/* 展开/收起全部 */}
          <Button
            size="icon"
            className="w-12 h-12 rounded-full shadow-lg"
            onClick={handleToggleExpand}
            title={allExpanded ? "收起全部" : "展开全部"}
          >
            {allExpanded ? <Minus className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
          </Button>

          {/* 排序切换 */}
          <Button
            size="icon"
            className="w-12 h-12 rounded-full shadow-lg"
            onClick={handleToggleSort}
            title="切换排序"
          >
            <ArrowUpDown className="h-5 w-5" />
          </Button>

          {/* 反转排序顺序 */}
          <Button
            size="icon"
            className="w-12 h-12 rounded-full shadow-lg"
            onClick={handleReverseSort}
            title="反转排序顺序"
          >
            {app.sortSettings.order === 'asc' ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </Button>
        </div>

        {/* 排序提示 */}
        {sortLabel && (
          <div className="fixed bottom-24 right-6 bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-lg z-50 animate-in fade-in slide-in-from-bottom-2">
            {sortLabel}
          </div>
        )}
        {/* 标题 */}
        <header className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            模拟人生4 Mod 更新检测程序
          </h1>
          <p className="text-muted-foreground">
            轻松检测和管理您的 Sims4 Mods 更新状态
          </p>
        </header>

        {/* 游戏版本信息 */}
        <Sims4VersionCard />

        {/* 统计卡片 */}
        <ModStatsCard
          totalMods={app.stats.totalMods}
          latestMods={app.stats.latestMods}
          outdatedMods={app.stats.outdatedMods}
          blockedMods={app.stats.blockedMods}
        />

        {/* 屏蔽列表 */}
        <ModBlockList
          blockedMods={app.blockedModsList}
          onUnblock={app.unblockMod}
          onClearAll={app.clearAllBlocked}
        />

        {/* Mod 管理 */}
        <SpotlightCard className="mt-6">
          <CardHeader>
            <CardTitle>Mod 管理</CardTitle>
            <CardDescription>
              {app.scanResult ? `路径: ${app.scanResult.path}` : '正在加载 Mod 路径...'}
            </CardDescription>
          </CardHeader>

          <div className="px-6 pb-6">
            {/* 操作栏 */}
            <ControlBar
              isScanning={app.isScanning}
              scanResult={app.scanResult}
              onScan={app.rescan}
              onCheckAllUpdates={app.checkAllUpdates}
              isCheckingUpdates={app.isCheckingUpdates}
            />

            {/* 错误提示 */}
            {app.error && (
              <ErrorAlert message={app.error} onDismiss={() => app.setError(null)} />
            )}

            {/* Mod 列表 */}
            {app.scanResult && app.scanResult.mods.length > 0 && (
              <div className="mt-6">
                <ModListHeader
                  onCheckAllUpdates={app.checkAllUpdates}
                  isCheckingUpdates={app.isCheckingUpdates}
                />
                <ModTree
                  treeData={treeData}
                  editingUrl={editingUrl}
                  tempUrl={tempUrl}
                  allExpanded={allExpanded}
                  onUrlEdit={handleUrlEdit}
                  onUrlSave={handleUrlSave}
                  onUrlCancel={handleUrlCancel}
                  onCheckUpdate={app.checkUpdate}
                  onBlock={app.blockMod}
                  onOpenFolder={app.openFolder}
                />
              </div>
            )}

            {/* 空状态 */}
            {app.scanResult && app.scanResult.mods.length === 0 && (
              <div className="mt-6 p-4 bg-muted rounded-lg text-center">
                <p className="text-muted-foreground">未找到任何 Mod 文件</p>
              </div>
            )}
          </div>
        </SpotlightCard>
      </div>
    </AnimatedBackground>
  )
}

export default App