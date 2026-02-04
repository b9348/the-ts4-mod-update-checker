import { useState, useCallback } from 'react'
import type { ModInfo, ScanResult } from '@/types/mod'
import { useModStorage, type SortSettings } from './useModStorage'
import { scanMods, checkModUpdate, openFolder } from './useModActions'
import { useModBlockList } from '@/components/mod-block-list'

const SORT_OPTION_LABELS: Record<SortSettings['option'], string> = {
  name: '文件名',
  date: '修改时间',
  size: '大小'
}

const SORT_ORDER_LABELS: Record<SortSettings['order'], string> = {
  asc: '升序',
  desc: '降序'
}

export function useApp() {
  // 存储管理
  const {
    loadModUrls,
    saveModUrl,
    loadModUpdateDates,
    saveModUpdateDate,
    deleteModUpdateDate,
    loadBlockedMods,
    saveBlockedMods,
    loadSortSettings,
    saveSortSettings
  } = useModStorage()

  const { isBlocked } = useModBlockList()

  // 状态
  const [isScanning, setIsScanning] = useState(false)
  const [scanResult, setScanResult] = useState<ScanResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [modUrls, setModUrls] = useState<Record<string, string>>({})
  const [blockedMods, setBlockedMods] = useState<Set<string>>(new Set())
  const [sortSettings, setSortSettings] = useState<SortSettings>({ option: 'name', order: 'asc' })

  // 初始化
  const initialize = useCallback(async () => {
    const urls = loadModUrls()
    const blocked = loadBlockedMods()
    const sort = loadSortSettings()
    setModUrls(urls)
    setBlockedMods(blocked)
    setSortSettings(sort)
    await handleScan(urls, blocked)
  }, [loadModUrls, loadBlockedMods, loadSortSettings])

  // 扫描
  const handleScan = useCallback(async (urls?: Record<string, string>, blocked?: Set<string>) => {
    setIsScanning(true)
    setError(null)

    try {
      const urlsToUse = urls || modUrls
      const blockedToUse = blocked || blockedMods
      const savedUpdateDates = loadModUpdateDates()
      const result = await scanMods(urlsToUse, blockedToUse, savedUpdateDates)
      setScanResult(result)
    } catch (err) {
      setError(String(err))
      console.error('扫描失败:', err)
    } finally {
      setIsScanning(false)
    }
  }, [modUrls, blockedMods, loadModUpdateDates])

  // 重新扫描
  const rescan = useCallback(async () => {
    const blocked = loadBlockedMods()
    setBlockedMods(blocked)
    await handleScan(modUrls, blocked)
  }, [loadBlockedMods, modUrls, handleScan])

  // 保存 Mod URL
  const saveModUrlAndSync = useCallback((modPath: string, url: string) => {
    // 标准化路径用于比较
    const normalizedModPath = modPath.replace(/\\/g, '/')

    saveModUrl(modPath, url)
    const newModUrls = { ...modUrls }
    if (url.trim()) {
      newModUrls[modPath] = url.trim()
    } else {
      delete newModUrls[modPath]
      // URL 被清空时，同时删除更新日期
      deleteModUpdateDate(modPath)
    }
    setModUrls(newModUrls)

    if (scanResult) {
      setScanResult({
        ...scanResult,
        mods: scanResult.mods.map(mod => {
          const normalizedPath = mod.path.replace(/\\/g, '/')
          if (normalizedPath === normalizedModPath) {
            if (url.trim()) {
              return { ...mod, sourceUrl: url.trim() }
            } else {
              // URL 被清空时，同时清除更新状态
              return {
                ...mod,
                sourceUrl: undefined,
                updateStatus: undefined,
                latestUpdateDate: undefined,
                checkingUpdate: false
              }
            }
          }
          return mod
        })
      })
    }
  }, [modUrls, scanResult, saveModUrl, deleteModUpdateDate])

  // 检查单个 Mod 更新
  const checkUpdate = useCallback(async (modPath: string, url: string) => {
    // 获取 mod 的 localUpdateDate
    const mod = scanResult?.mods.find(m => m.path === modPath)
    const localUpdateDate = mod?.localUpdateDate

    const onUpdate = (path: string, update: Partial<ModInfo>) => {
      if (scanResult) {
        setScanResult({
          ...scanResult,
          mods: scanResult.mods.map(m =>
            m.path === path ? { ...m, ...update } : m
          )
        })

        if (update.latestUpdateDate) {
          saveModUpdateDate(path, update.latestUpdateDate)
        }
      }
    }

    await checkModUpdate(modPath, url, localUpdateDate, onUpdate)
  }, [scanResult, saveModUpdateDate])

  // 检查所有更新
  const checkAllUpdates = useCallback(async () => {
    if (!scanResult) return

    const modsToCheck = scanResult.mods.filter(mod => mod.sourceUrl && !mod.isHidden)
    for (const mod of modsToCheck) {
      if (mod.sourceUrl) {
        await checkUpdate(mod.path, mod.sourceUrl)
      }
    }
  }, [scanResult, checkUpdate])

  // 屏蔽 Mod
  const blockMod = useCallback((modPath: string) => {
    const newBlockedMods = new Set(blockedMods)
    newBlockedMods.add(modPath)
    setBlockedMods(newBlockedMods)
    saveBlockedMods(newBlockedMods)

    if (scanResult) {
      // 获取要屏蔽的 mod
      const targetMod = scanResult.mods.find(mod => mod.path === modPath)

      // 如果是文件夹，同时屏蔽所有子文件
      if (targetMod?.is_folder) {
        setScanResult({
          ...scanResult,
          mods: scanResult.mods.map(mod =>
            mod.path === modPath || mod.path.startsWith(modPath + '/')
              ? { ...mod, isHidden: true }
              : mod
          )
        })
      } else {
        setScanResult({
          ...scanResult,
          mods: scanResult.mods.map(mod =>
            mod.path === modPath ? { ...mod, isHidden: true } : mod
          )
        })
      }
    }
  }, [blockedMods, scanResult, saveBlockedMods])

  // 还原 Mod
  const unblockMod = useCallback((modPath: string) => {
    const newBlockedMods = new Set(blockedMods)
    newBlockedMods.delete(modPath)
    setBlockedMods(newBlockedMods)
    saveBlockedMods(newBlockedMods)

    if (scanResult) {
      // 获取要还原的 mod
      const targetMod = scanResult.mods.find(mod => mod.path === modPath)

      // 如果是文件夹，同时还原所有子文件
      if (targetMod?.is_folder) {
        setScanResult({
          ...scanResult,
          mods: scanResult.mods.map(mod =>
            mod.path === modPath || mod.path.startsWith(modPath + '/')
              ? { ...mod, isHidden: false }
              : mod
          )
        })
      } else {
        setScanResult({
          ...scanResult,
          mods: scanResult.mods.map(mod =>
            mod.path === modPath ? { ...mod, isHidden: false } : mod
          )
        })
      }
    }
  }, [blockedMods, scanResult, saveBlockedMods])

  // 清空所有屏蔽
  const clearAllBlocked = useCallback(() => {
    const newBlockedMods = new Set()
    setBlockedMods(newBlockedMods)
    saveBlockedMods(newBlockedMods)

    if (scanResult) {
      setScanResult({
        ...scanResult,
        mods: scanResult.mods.map(mod => ({ ...mod, isHidden: false }))
      })
    }
  }, [scanResult, saveBlockedMods])

  // 获取统计信息
  const stats = {
    totalMods: scanResult?.total_count || 0,
    latestMods: scanResult?.mods.filter(m => m.updateStatus === 'latest' && !m.isHidden).length || 0,
    outdatedMods: scanResult?.mods.filter(m => m.updateStatus === 'outdated' && !m.isHidden).length || 0,
    blockedMods: scanResult?.mods.filter(m => m.isHidden).length || 0
  }

  // 获取可见的 Mods
  const visibleMods = scanResult?.mods.filter(mod => !mod.isHidden) || []

  // 获取已屏蔽的 Mods
  const blockedModsList = scanResult?.mods
    .filter(mod => mod.isHidden)
    .map(mod => ({
      name: mod.name,
      path: mod.path,
      size: mod.size,
      is_folder: mod.is_folder
    })) || []

  // 是否正在检查更新
  const isCheckingUpdates = scanResult?.mods.some(m => m.checkingUpdate) || false

  // 切换排序
  const toggleSort = useCallback((): string => {
    const { option, order } = sortSettings

    // 切换排序选项：name -> date -> size -> name
    const options: SortSettings['option'][] = ['name', 'date', 'size']
    const nextOptionIndex = (options.indexOf(option) + 1) % options.length
    const nextOption = options[nextOptionIndex]

    // 保持当前顺序，或者如果回到 name 则重置为升序
    const nextOrder: SortSettings['order'] = nextOption === 'name' ? 'asc' : order

    const newSettings: SortSettings = { option: nextOption, order: nextOrder }
    setSortSettings(newSettings)
    saveSortSettings(newSettings)

    return `${SORT_OPTION_LABELS[nextOption]} - ${SORT_ORDER_LABELS[nextOrder]}`
  }, [sortSettings, saveSortSettings])

  // 反转排序顺序
  const reverseSortOrder = useCallback((): string => {
    const newOrder: SortSettings['order'] = sortSettings.order === 'asc' ? 'desc' : 'asc'
    const newSettings: SortSettings = { option: sortSettings.option, order: newOrder }
    setSortSettings(newSettings)
    saveSortSettings(newSettings)

    return `${SORT_OPTION_LABELS[sortSettings.option]} - ${SORT_ORDER_LABELS[newOrder]}`
  }, [sortSettings, saveSortSettings])

  return {
    // 状态
    isScanning,
    scanResult,
    error,
    modUrls,
    stats,
    visibleMods,
    blockedModsList,
    isCheckingUpdates,
    sortSettings,

    // 操作
    initialize,
    rescan,
    saveModUrl: saveModUrlAndSync,
    checkUpdate,
    checkAllUpdates,
    blockMod,
    unblockMod,
    clearAllBlocked,
    openFolder,
    toggleSort,
    reverseSortOrder,

    // 设置
    setError
  }
}