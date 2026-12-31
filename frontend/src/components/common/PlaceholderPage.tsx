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
        <p className="placeholder-card__label">Coming soon</p>
        <p>
          This workspace is being prepared. Check back soon for the next set of
          tools and insights.
        </p>
      </Card>
    </div>
  )
}
