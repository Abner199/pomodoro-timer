import { useEffect } from 'react'
import clsx from 'clsx'

export default function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const widthMap = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-2xl',
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={clsx(
          'w-full bg-white dark:bg-neutral-800 rounded-2xl shadow-2xl overflow-hidden',
          widthMap[size],
        )}
      >
        {title && (
          <div className="px-6 py-4 border-b border-neutral-100 dark:border-neutral-700">
            <h3 className="text-lg font-semibold">{title}</h3>
          </div>
        )}
        <div className="px-6 py-5">{children}</div>
        {footer && (
          <div className="px-6 py-3 border-t border-neutral-100 dark:border-neutral-700 flex justify-end gap-2 bg-neutral-50 dark:bg-neutral-900/50">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
