import { Button } from '@/components/ui/button'
import { RefreshCw, HardDrive } from 'lucide-react'
import { formatFileSize } from '@/lib/formatters'
import type { ScanResult } from '@/types/mod'

interface ControlBarProps {
  isScanning: boolean
  scanResult: ScanResult | null
  onScan: () => void
  onCheckAllUpdates: () => void
  isCheckingUpdates: boolean
}

export function ControlBar({
  isScanning,
  scanResult,
  onScan,
  onCheckAllUpdates,
  isCheckingUpdates
}: ControlBarProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <Button
        onClick={onScan}
        disabled={isScanning}
        className="flex-1 sm:flex-none"
      >
        {isScanning ? (
          <>
            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
            扫描中...
          </>
        ) : (
          <>
            <RefreshCw className="mr-2 h-4 w-4" />
            重新扫描
          </>
        )}
      </Button>

      {scanResult && (
        <Button variant="outline">
          <HardDrive className="mr-2 h-4 w-4" />
          总大小: {formatFileSize(scanResult.total_size)}
        </Button>
      )}
    </div>
  )
}

interface ModListHeaderProps {
  onCheckAllUpdates: () => void
  isCheckingUpdates: boolean
}

export function ModListHeader({ onCheckAllUpdates, isCheckingUpdates }: ModListHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h3 className="font-semibold">Mod 列表</h3>
      <Button
        size="sm"
        variant="outline"
        onClick={onCheckAllUpdates}
        disabled={isCheckingUpdates}
      >
        {isCheckingUpdates ? (
          <>
            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
            检查中...
          </>
        ) : (
          <>
            <RefreshCw className="mr-2 h-4 w-4" />
            检查所有更新
          </>
        )}
      </Button>
    </div>
  )
}