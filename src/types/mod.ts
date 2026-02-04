export interface ModInfo {
  name: string
  path: string
  size: number
  is_folder: boolean
  sourceUrl?: string
  localUpdateDate?: string // 本地 Mod 的更新日期（安装时间）
  latestUpdateDate?: string // 从网页获取的最新更新日期
  updateStatus?: 'latest' | 'outdated' | 'unknown'
  checkingUpdate?: boolean
  isHidden?: boolean // 是否被屏蔽
}

export interface ScanResult {
  mods: ModInfo[]
  total_count: number
  total_size: number
  path: string
}

export type UpdateStatus = 'latest' | 'outdated' | 'unknown'

export interface Sims4VersionInfo {
  version?: string
  install_path?: string
  source?: string // "Steam" 或 "EA/Origin"
  error?: string
  latest_ea_version?: EaOfficialVersionInfo
}

export interface EaOfficialVersionInfo {
  pc_version?: string
  mac_version?: string
  console_version?: string
  update_date: string
  article_url: string
  article_title: string
}