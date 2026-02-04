import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface AnimatedListProps {
  children: React.ReactNode
  className?: string
}

export function AnimatedList({ children, className }: AnimatedListProps) {
  return (
    <div className={cn('space-y-3', className)}>
      {children}
    </div>
  )
}

interface AnimatedListItemProps {
  children: React.ReactNode
  index: number
  className?: string
}

export function AnimatedListItem({ children, index, className }: AnimatedListItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: 0.3,
        delay: index * 0.05,
        ease: 'easeOut',
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}