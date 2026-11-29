import * as React from 'react'
import { cn } from '@/lib/utils'

export const fieldClass =
  'w-full h-[var(--input-height)] rounded-[var(--input-radius)] border border-[var(--input-border)] bg-[var(--input-bg)] px-4 text-base text-foreground placeholder:text-muted-foreground transition-colors focus-visible:border-[var(--color-ring)] aria-[invalid=true]:border-destructive'

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => <input ref={ref} className={cn(fieldClass, className)} {...props} />,
)
Input.displayName = 'Input'

export const NativeSelect = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select ref={ref} className={cn(fieldClass, 'appearance-none bg-[length:1rem] bg-[right_1rem_center] bg-no-repeat pr-10', className)}
      style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238c95ae' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}
      {...props}>
      {children}
    </select>
  ),
)
NativeSelect.displayName = 'NativeSelect'
