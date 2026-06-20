import clsx from 'clsx'

export default function Card({ className, children, ...props }) {
  return (
    <div
      className={clsx(
        'bg-white dark:bg-neutral-800 rounded-2xl shadow-card p-6 transition-shadow',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
