import type { VariantProps } from 'class-variance-authority'
import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** A link that looks like the Button next to it. */
export function LinkButton({
  variant,
  ...props
}: Omit<React.ComponentProps<typeof Link>, 'className'> & Pick<VariantProps<typeof buttonVariants>, 'variant'>) {
  return <Link className={cn(buttonVariants({ variant, size: 'touch' }))} {...props} />
}
