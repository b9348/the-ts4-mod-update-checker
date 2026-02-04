import { useState, useEffect } from 'react'
import type { Sims4VersionInfo, EaOfficialVersionInfo } from '@/types/mod'
import { getSims4Version, getEaOfficialVersion } from './useModActions'

const EA_VERSION_CACHE_KEY = 'eaOfficialVersionCache'

interface EaVersionCache {
  data: EaOfficialVersionInfo
  fetchDate: string // YYYY-MM-DD 格式
}

/**
 * 获取今天的日期字符串 (YYYY-MM-DD)
 */
function getTodayDateString(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

/**
 * 从 localStorage 加载 EA 版本缓存
 */
function loadEaVersionCache(): EaVersionCache | null {
  try {
    const saved = localStorage.getItem(EA_VERSION_CACHE_KEY)
    if (saved) {
      return JSON.parse(saved) as EaVersionCache
    }
  } catch (err) {
    console.error('加载 EA 版本缓存失败:', err)
  }
  return null
}

/**
 * 保存 EA 版本缓存到 localStorage
 */
function saveEaVersionCache(data: EaOfficialVersionInfo): void {
  try {
    const cache: EaVersionCache = {
      data,
      fetchDate: getTodayDateString()
    }
    localStorage.setItem(EA_VERSION_CACHE_KEY, JSON.stringify(cache))
  } catch (err) {
    console.error('保存 EA 版本缓存失败:', err)
  }
}

export function useSims4Version() {
  const [versionInfo, setVersionInfo] = useState<Sims4VersionInfo | null>(null)
  const [eaOfficialVersion, setEaOfficialVersion] = useState<EaOfficialVersionInfo | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isEaLoading, setIsEaLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [eaError, setEaError] = useState<string | null>(null)

  const fetchVersion = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const info = await getSims4Version()
      setVersionInfo(info)

      if (info.error) {
        setError(info.error)
      }
    } catch (err) {
      const errorMsg = String(err)
      setError(errorMsg)
      console.error('获取 Sims 4 版本失败:', err)
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * 获取 EA 官方版本（强制从网络获取）
   */
  const fetchEaOfficialVersion = async () => {
    setIsEaLoading(true)
    setEaError(null)

    try {
      const info = await getEaOfficialVersion()
      setEaOfficialVersion(info)
      saveEaVersionCache(info)
    } catch (err) {
      const errorMsg = String(err)
      setEaError(errorMsg)
      console.error('获取 EA 官方版本失败:', err)
    } finally {
      setIsEaLoading(false)
    }
  }

  /**
   * 加载 EA 官方版本（优先使用当天缓存）
   */
  const loadEaOfficialVersion = async () => {
    const cache = loadEaVersionCache()
    const today = getTodayDateString()

    // 如果缓存存在且是今天获取的，直接使用缓存
    if (cache && cache.fetchDate === today) {
      setEaOfficialVersion(cache.data)
      return
    }

    // 否则从网络获取
    await fetchEaOfficialVersion()
  }

  const fetchAllVersions = async () => {
    await Promise.all([fetchVersion(), fetchEaOfficialVersion()])
  }

  useEffect(() => {
    fetchVersion()
    loadEaOfficialVersion()
  }, [])

  return {
    versionInfo,
    eaOfficialVersion,
    isLoading,
    isEaLoading,
    error,
    eaError,
    refetch: fetchVersion,
    refetchEa: fetchEaOfficialVersion, // 手动刷新时强制从网络获取
    refetchAll: fetchAllVersions
  }
}
