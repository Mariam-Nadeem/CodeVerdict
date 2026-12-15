import type { ComponentProps } from 'react'

type CardProps = ComponentProps<'section'>

export function Card({ className = '', ...props }: CardProps) {
  return <section className={`ui-card ${className}`.trim()} {...props} />
}
