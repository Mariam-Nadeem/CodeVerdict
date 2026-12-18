import { Card } from '../ui/Card'
import { PageHeading } from './PageHeading'

type PlaceholderPageProps = {
  title: string
  description: string
  section: string
}

export function PlaceholderPage({
  title,
  description,
  section,
}: PlaceholderPageProps) {
  return (
    <div className="page-stack">
      <PageHeading title={title} description={description} eyebrow={section} />
      <Card className="placeholder-card">
        <p className="placeholder-card__label">Page foundation</p>
        <p>
          This page shell establishes the confirmed workflow. Data, actions, and
          service integration will be added in their implementation phases.
        </p>
      </Card>
    </div>
  )
}
