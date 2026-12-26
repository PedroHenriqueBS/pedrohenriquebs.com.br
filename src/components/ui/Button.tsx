import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react'
import { buttonStyles, type ButtonVariant } from './buttonStyles'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }

export function Button({ variant, className = '', type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={`${buttonStyles(variant)} ${className}`} {...rest} />
}

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  variant?: ButtonVariant
}

/** Link to another site or app; web addresses open in a new tab. */
export function ButtonLink({ variant, className = '', ...rest }: ButtonLinkProps) {
  const external = rest.href.startsWith('http')
  return (
    <a
      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
      className={`${buttonStyles(variant)} ${className}`}
      {...rest}
    />
  )
}
