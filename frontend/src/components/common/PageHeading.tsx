import type { ReactNode } from 'react'

type PageHeadingProps = {
  title: string
  description: string
  eyebrow?: string
  actions?: ReactNode
}

export function PageHeading({
  title,
  description,
  eyebrow,
  actions,
}: PageHeadingProps) {
  return (
    <header className="page-heading">
      <div className="page-heading__copy">
        {eyebrow ? <p className="page-heading__eyebrow">{eyebrow}</p> : null}
        <h1>{title}</h1>
        <p className="page-heading__description">{description}</p>
      </div>
      {actions ? <div className="page-heading__actions">{actions}</div> : null}
    </header>
  )
}
