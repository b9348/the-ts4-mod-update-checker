/**
 * 格式化文件大小
 * @param bytes 文件大小（字节）
 * @returns 格式化后的文件大小字符串
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`
}

/**
 * 比较两个日期，判断本地日期是否是最新的
 * @param localDate 本地日期字符串 (格式: YYYY/MM/DD)
 * @param latestDate 最新日期字符串 (格式: YYYY/MM/DD)
 * @returns 如果本地日期 >= 最新日期返回 'latest'，否则返回 'outdated'
 */
export function compareUpdateDates(
  localDate: string,
  latestDate: string
): 'latest' | 'outdated' {
  const d1 = new Date(localDate.replace(/\//g, '-'))
  const d2 = new Date(latestDate.replace(/\//g, '-'))
  return d1 >= d2 ? 'latest' : 'outdated'
}