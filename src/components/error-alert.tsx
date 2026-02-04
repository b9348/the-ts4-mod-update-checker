import { X } from 'lucide-react'

interface ErrorAlertProps {
  message: string
  onDismiss: () => void
}

export function ErrorAlert({ message, onDismiss }: ErrorAlertProps) {
  return (
    <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
      <div className="flex items-start justify-between">
        <div className="flex-grow">
          <h3 className="font-semibold mb-2 text-red-800 dark:text-red-200">错误</h3>
          <p className="text-sm text-red-600 dark:text-red-400">{message}</p>
        </div>
        <button
          onClick={onDismiss}
          className="flex-shrink-0 ml-4 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200"
          aria-label="关闭"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}