import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { PageHeading } from '../../components/common/PageHeading'

export function NotFoundPage() {
  return (
    <main className="not-found-page">
      <PageHeading
        description="The page address may be incorrect or the page may have moved."
        eyebrow="404"
        title="Page not found"
      />
      <Card className="placeholder-card">
        <Link className="text-link" to="/auth/login">Return to sign in</Link>
      </Card>
    </main>
  )
}
