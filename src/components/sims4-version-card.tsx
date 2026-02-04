import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useSims4Version } from '@/hooks/useSims4Version'
import { openFolder, openUrl } from '@/hooks/useModActions'
import { Loader2, CheckCircle2, XCircle, Info, Globe, RefreshCw, FolderOpen, ExternalLink } from 'lucide-react'
import type { EaOfficialVersionInfo } from '@/types/mod'

export function Sims4VersionCard() {
  const { versionInfo, eaOfficialVersion, isLoading, isEaLoading, error, eaError, refetchEa } = useSims4Version()

  if (isLoading) {
    return (
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            正在检测游戏版本...
          </CardTitle>
        </CardHeader>
      </Card>
    )
  }

  if (error && !versionInfo) {
    return (
      <Card className="mb-6 border-destructive/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <XCircle className="h-5 w-5" />
            无法检测游戏版本
          </CardTitle>
          <CardDescription className="text-destructive/80">{error}</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (!versionInfo) {
    return null
  }

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {versionInfo.version ? (
            <>
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              The Sims 4 版本信息
            </>
          ) : (
            <>
              <Info className="h-5 w-5 text-yellow-500" />
              The Sims 4 版本信息
            </>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 版本号 */}
          <div>
            <div className="text-sm text-muted-foreground mb-1">版本号</div>
            <div className="flex items-center gap-2">
              <div className="text-lg font-semibold">
                {versionInfo.version || (
                  <span className="text-muted-foreground text-sm">未知</span>
                )}
              </div>
              {/* EA 官方最新版本 */}
              {eaOfficialVersion && (
                <div className="flex items-center gap-1">
                  <Globe className="h-4 w-4 text-blue-500" />
                  <button
                    onClick={() => openUrl(eaOfficialVersion.article_url)}
                    className="text-sm text-blue-500 hover:text-blue-700 hover:underline flex items-center gap-1"
                    title={`${eaOfficialVersion.article_title}\n点击在默认浏览器中打开`}
                  >
                    最新版: {eaOfficialVersion.pc_version || '未知'}
                    <ExternalLink className="h-3 w-3" />
                  </button>
                  {isEaLoading && (
                    <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 来源 */}
          <div>
            <div className="text-sm text-muted-foreground mb-1">游戏来源</div>
            <div className="text-lg font-semibold">
              {versionInfo.source || (
                <span className="text-muted-foreground text-sm">未知</span>
              )}
            </div>
          </div>

          {/* 安装路径 */}
          <div className="md:col-span-2">
            <div className="text-sm text-muted-foreground mb-1">安装路径</div>
            <div className="flex items-center gap-2">
              <div className="text-sm font-mono truncate flex-1" title={versionInfo.install_path}>
                {versionInfo.install_path || (
                  <span className="text-muted-foreground">未知</span>
                )}
              </div>
              {versionInfo.install_path && (
                <button
                  onClick={() => openFolder(versionInfo.install_path!)}
                  className="flex items-center gap-1 px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
                  title="打开游戏目录"
                >
                  <FolderOpen className="h-4 w-4" />
                  打开目录
                </button>
              )}
            </div>
          </div>
        </div>

        {/* EA 官方版本加载中 */}
        {isEaLoading && !eaOfficialVersion && (
          <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-md">
            <div className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin text-blue-600 dark:text-blue-500" />
              <div className="font-semibold text-blue-900 dark:text-blue-100">
                正在获取 EA 官方最新版本...
              </div>
            </div>
          </div>
        )}

        {/* EA 官方版本详情 */}
        {eaOfficialVersion && (
          <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-md">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-blue-600 dark:text-blue-500" />
                <div className="font-semibold text-blue-900 dark:text-blue-100">
                  EA 官方最新版本
                </div>
              </div>
              <button
                onClick={refetchEa}
                className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1"
                title="刷新 EA 版本信息"
              >
                <RefreshCw className={`h-4 w-4 ${isEaLoading ? 'animate-spin' : ''}`} />
                刷新
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
              <div>
                <div className="text-blue-800 dark:text-blue-300/80 mb-1">PC 版本</div>
                <div className="font-mono font-semibold text-blue-900 dark:text-blue-100">
                  {eaOfficialVersion.pc_version || '未知'}
                </div>
              </div>
              <div>
                <div className="text-blue-800 dark:text-blue-300/80 mb-1">Mac 版本</div>
                <div className="font-mono font-semibold text-blue-900 dark:text-blue-100">
                  {eaOfficialVersion.mac_version || '未知'}
                </div>
              </div>
              <div>
                <div className="text-blue-800 dark:text-blue-300/80 mb-1">主机版本</div>
                <div className="font-mono font-semibold text-blue-900 dark:text-blue-100">
                  {eaOfficialVersion.console_version || '未知'}
                </div>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-blue-200 dark:border-blue-800">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => openUrl(eaOfficialVersion.article_url)}
                  className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 hover:underline text-left flex-1 truncate mr-2"
                  title="点击在默认浏览器中打开"
                >
                  {eaOfficialVersion.article_title}
                  <ExternalLink className="h-3 w-3 inline ml-1" />
                </button>
                <span className="text-xs text-blue-600 dark:text-blue-400 flex-shrink-0">
                  {eaOfficialVersion.update_date}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* EA 版本加载错误 */}
        {eaError && !eaOfficialVersion && (
          <div className="mt-4 p-3 bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800 rounded-md">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 text-orange-600 dark:text-orange-500 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-orange-800 dark:text-orange-200">
                <div className="font-semibold mb-1">无法获取 EA 官方版本</div>
                <div>{eaError}</div>
              </div>
            </div>
          </div>
        )}

        {/* 本地版本检测错误 */}
        {versionInfo.error && (
          <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-md">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 text-yellow-600 dark:text-yellow-500 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-yellow-800 dark:text-yellow-200">
                {versionInfo.error}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
