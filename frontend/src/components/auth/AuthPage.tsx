import type { ReactNode } from 'react'
import { Card } from '../ui/Card'
import { PageHeading } from '../common/PageHeading'
import { AuthFeedback, type AuthFeedbackState } from './AuthFeedback'

type AuthPageProps = {
  title: string
  description: string
  children: ReactNode
  links?: ReactNode
  feedback?: AuthFeedbackState | null
  className?: string
}

export function AuthPage({
  title,
  description,
  children,
  links,
  feedback,
  className = '',
}: AuthPageProps) {
  return (
    <div className={`auth-page ${className}`.trim()}>
      <PageHeading
        description={description}
        eyebrow="CodeVerdict account"
        title={title}
      />
      <Card className="auth-card">
        {feedback ? <AuthFeedback feedback={feedback} /> : null}
        {children}
        {links ? (
          <nav aria-label="Related authentication pages" className="auth-links">
            {links}
          </nav>
        ) : null}
      </Card>
    </div>
  )
}
