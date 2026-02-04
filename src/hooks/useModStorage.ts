import { useCallback } from 'react'

export type SortOption = 'name' | 'date' | 'size'
export type SortOrder = 'asc' | 'desc'

export interface SortSettings {
  option: SortOption
  order: SortOrder
}

/**
 * Mod URL 管理的 Hook
 */
export function useModStorage() {
  const STORAGE_KEYS = {
    MOD_URLS: 'modUrls',
    MOD_UPDATE_DATES: 'modUpdateDates',
    BLOCKED_MOD_PATHS: 'blockedModPaths',
    SORT_SETTINGS: 'sortSettings'
  }

  /**
   * 加载 Mod URLs
   */
  const loadModUrls = useCallback((): Record<string, string> => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MOD_URLS)
      if (saved) {
        return JSON.parse(saved) as Record<string, string>
      }
    } catch (err) {
      console.error('加载 mod URLs 失败:', err)
    }
    return {}
  }, [])

  /**
   * 保存 Mod URL
   */
  const saveModUrl = useCallback((modPath: string, url: string): void => {
    const urls = loadModUrls()
    // 标准化路径作为 key
    const normalizedPath = modPath.replace(/\\/g, '/')
    if (url.trim()) {
      urls[normalizedPath] = url.trim()
    } else {
      delete urls[normalizedPath]
    }
    localStorage.setItem(STORAGE_KEYS.MOD_URLS, JSON.stringify(urls))
  }, [loadModUrls])

  /**
   * 加载 Mod 更新日期
   */
  const loadModUpdateDates = useCallback((): Record<string, string> => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MOD_UPDATE_DATES)
      if (saved) {
        return JSON.parse(saved) as Record<string, string>
      }
    } catch (err) {
      console.error('加载 mod 更新日期失败:', err)
    }
    return {}
  }, [])

  /**
   * 保存 Mod 更新日期
   */
  const saveModUpdateDate = useCallback((modPath: string, updateDate: string): void => {
    const dates = loadModUpdateDates()
    // 标准化路径作为 key
    const normalizedPath = modPath.replace(/\\/g, '/')
    dates[normalizedPath] = updateDate
    localStorage.setItem(STORAGE_KEYS.MOD_UPDATE_DATES, JSON.stringify(dates))
  }, [loadModUpdateDates])

  /**
   * 删除 Mod 更新日期
   */
  const deleteModUpdateDate = useCallback((modPath: string): void => {
    const dates = loadModUpdateDates()
    const normalizedPath = modPath.replace(/\\/g, '/')
    delete dates[normalizedPath]
    localStorage.setItem(STORAGE_KEYS.MOD_UPDATE_DATES, JSON.stringify(dates))
  }, [loadModUpdateDates])

  /**
   * 加载屏蔽的 Mod 路径
   */
  const loadBlockedMods = useCallback((): Set<string> => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BLOCKED_MOD_PATHS)
      if (saved) {
        const paths = JSON.parse(saved) as string[]
        return new Set(paths)
      }
    } catch (err) {
      console.error('加载屏蔽列表失败:', err)
    }
    return new Set()
  }, [])

  /**
   * 保存屏蔽的 Mod 路径
   */
    const saveBlockedMods = useCallback((blockedMods: Set<string>): void => {
      try {
        localStorage.setItem(
          STORAGE_KEYS.BLOCKED_MOD_PATHS,
          JSON.stringify(Array.from(blockedMods))
        )
      } catch (err) {
        console.error('保存屏蔽列表失败:', err)
      }
    }, [])
  
    /**
     * 加载排序设置
     */
    const loadSortSettings = useCallback((): SortSettings => {
      try {
        const saved = localStorage.getItem(STORAGE_KEYS.SORT_SETTINGS)
        if (saved) {
          const settings = JSON.parse(saved) as SortSettings
          // 验证设置是否有效
          if (['name', 'date', 'size'].includes(settings.option) &&
              ['asc', 'desc'].includes(settings.order)) {
            return settings
          }
        }
      } catch (err) {
        console.error('加载排序设置失败:', err)
      }
      // 返回默认设置
      return { option: 'name', order: 'asc' }
    }, [])
  
    /**
     * 保存排序设置
     */
    const saveSortSettings = useCallback((settings: SortSettings): void => {
      try {
        localStorage.setItem(STORAGE_KEYS.SORT_SETTINGS, JSON.stringify(settings))
      } catch (err) {
        console.error('保存排序设置失败:', err)
      }
    }, [])
  
    return {
      STORAGE_KEYS,
      loadModUrls,
      saveModUrl,
      loadModUpdateDates,
      saveModUpdateDate,
      deleteModUpdateDate,
      loadBlockedMods,
      saveBlockedMods,
      loadSortSettings,
      saveSortSettings
    }
  }