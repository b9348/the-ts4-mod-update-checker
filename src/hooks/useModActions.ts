import { invoke } from '@tauri-apps/api/core'
import { open } from '@tauri-apps/plugin-shell'
import type { ModInfo, ScanResult, UpdateStatus, Sims4VersionInfo } from '@/types/mod'

export interface ModVersionInfo {
  url: string
  latest_update_date: string | null
  mod_update_date: string | null
  translation_update_date: string | null
  version_compatibility_date: string | null
  error: string | null
  debug_info: string | null
}

/**
 * 检询单个 Mod 的更新状态
 * @param modPath Mod 路径
 * @param url Mod 来源 URL
 * @param localUpdateDate 本地更新日期
 * @param onUpdate 更新回调
 */
export async function checkModUpdate(
  modPath: string,
  url: string,
  localUpdateDate: string | undefined,
  onUpdate: (modPath: string, update: Partial<ModInfo>) => void
): Promise<void> {
  if (!url) return

  // 更新为检查中状态
  onUpdate(modPath, { checkingUpdate: true })

  try {
    const result = await invoke<ModVersionInfo>('fetch_mod_last_update', { url })
    const latestUpdateDate = result.latest_update_date || undefined

    // 对比本地日期和最新日期
    let updateStatus: UpdateStatus = 'unknown'
    if (latestUpdateDate && localUpdateDate) {
      const localDate = new Date(localUpdateDate.replace(/\//g, '-'))
      const latestDate = new Date(latestUpdateDate.replace(/\//g, '-'))
      updateStatus = localDate >= latestDate ? 'latest' : 'outdated'
    }

    onUpdate(modPath, {
      latestUpdateDate,
      updateStatus,
      checkingUpdate: false
    })
  } catch (err) {
    console.error('检查更新失败:', err)
    onUpdate(modPath, { checkingUpdate: false })
  }
}

/**
 * 扫描 Mods 目录
 * @param urls Mod URLs 映射
 * @param blockedMods 屏蔽的 Mod 路径集合
 * @param savedUpdateDates 已保存的更新日期
 * @returns 扫描结果
 */
export async function scanMods(
  urls: Record<string, string>,
  blockedMods: Set<string>,
  savedUpdateDates: Record<string, string>
): Promise<ScanResult> {
  const { invoke } = await import('@tauri-apps/api/core')

  // 获取 TS4 Mods 路径
  const modsPath = await invoke<string>('get_sims4_mods_path')

  // 扫描目录
  const result = await invoke<ScanResult>('scan_mods_directory', { path: modsPath })

  // 为每个 mod 添加额外信息
  const resultWithUrls: ScanResult = {
    ...result,
    mods: result.mods.map(mod => {
      // 标准化路径用于查找
      const normalizedModPath = mod.path.replace(/\\/g, '/')

      // 检查是否被屏蔽（直接屏蔽或父文件夹被屏蔽）
      const isDirectlyHidden = blockedMods.has(mod.path) || blockedMods.has(normalizedModPath)
      let isHidden = isDirectlyHidden

      // 如果不是直接屏蔽，检查父文件夹是否被屏蔽
      if (!isDirectlyHidden) {
        for (const blockedPath of blockedMods) {
          // 标准化路径
          const normalizedBlockedPath = blockedPath.replace(/\\/g, '/')

          // 如果 mod 路径以被屏蔽的文件夹路径开头（加上分隔符）
          if (normalizedModPath.startsWith(normalizedBlockedPath + '/')) {
            isHidden = true
            break
          }
        }
      }

      const modData: ModInfo = {
        ...mod,
        localUpdateDate: (mod as any).local_update_date,
        latestUpdateDate: savedUpdateDates[mod.path] || savedUpdateDates[normalizedModPath] || undefined,
        sourceUrl: urls[mod.path] || urls[normalizedModPath],
        isHidden
      }

      // 如果有本地和最新日期，自动计算状态
      if (modData.localUpdateDate && modData.latestUpdateDate) {
        const localDate = new Date(modData.localUpdateDate.replace(/\//g, '-'))
        const latestDate = new Date(modData.latestUpdateDate.replace(/\//g, '-'))
        modData.updateStatus = localDate >= latestDate ? 'latest' : 'outdated'
      }

      return modData
    })
  }

  return resultWithUrls
}

/**
 * 打开文件夹
 * @param path 文件夹路径
 */
export async function openFolder(path: string): Promise<void> {
  await invoke('open_path', { path })
}

/**
 * 在默认浏览器中打开 URL
 * @param url 要打开的 URL
 */
export async function openUrl(url: string): Promise<void> {
  await open(url)
}

/**
 * 获取 The Sims 4 版本信息
 * @returns 版本信息
 */
export async function getSims4Version(): Promise<Sims4VersionInfo> {
  return await invoke<Sims4VersionInfo>('get_sims4_version')
}

/**
 * 获取 EA 官方最新版本信息
 * @returns EA 官方版本信息
 */
export async function getEaOfficialVersion(): Promise<EaOfficialVersionInfo> {
  return await invoke<EaOfficialVersionInfo>('get_ea_official_version')
}