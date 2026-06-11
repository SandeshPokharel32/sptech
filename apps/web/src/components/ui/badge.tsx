import { cn } from '@/lib/utils';

type Variant = 'default' | 'accent' | 'pink' | 'success' | 'warning';

const variants: Record<Variant, string> = {
  default: 'bg-tile text-foreground',
  accent: 'bg-accent text-accent-foreground',
  pink: 'bg-pink text-white',
  success: 'bg-green-100 text-green-800',
  warning: 'bg-amber-100 text-amber-800',
};

export function Badge({
  className,
  variant = 'default',
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
