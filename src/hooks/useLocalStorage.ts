import { useState, useEffect } from 'react'

/**
 * 从 localStorage 加载数据的 hook
 * @param key localStorage 的键名
 * @param defaultValue 默认值
 */
export function useLocalStorage<T>(
  key: string,
  defaultValue: T
): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key)
      if (saved) {
        return JSON.parse(saved) as T
      }
    } catch (err) {
      console.error(`加载 ${key} 失败:`, err)
    }
    return defaultValue
  })

  const setStoredValue = (newValue: T) => {
    setValue(newValue)
    try {
      localStorage.setItem(key, JSON.stringify(newValue))
    } catch (err) {
      console.error(`保存 ${key} 失败:`, err)
    }
  }

  return [value, setStoredValue]
}