import clsx from 'clsx'

export default function IconButton({ className, children, ...props }) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center w-9 h-9 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
