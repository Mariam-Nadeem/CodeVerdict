import type { NavigationLink } from './navigation.ts'

const labels: Record<string, string> = {
  new: 'Create', edit: 'Edit', import: 'Student import', participants: 'Participants',
  cases: 'Test cases', reference: 'Reference solution',
}

export function workspaceTrail(path: string, links: NavigationLink[]) {
  const home = links[0]
  const section = links.find(link => path === link.to || path.startsWith(link.to + '/'))
  if (!section) return path === '/admin/students/import'
    ? { parent: links.find(link => link.to === '/admin/users') ?? home, label: labels.import }
    : { parent: home, label: 'Results' }
  if (path === section.to) return { parent: section === home ? null : home, label: section.label }
  const parts = path.slice(section.to.length + 1).split('/')
  if (section.to.endsWith('/tests') && parts.length > 1) {
    return {
      parent: { to: section.to + '/' + parts[0], label: 'Assessment' },
      label: parts[1] === 'problems' ? 'Solve' : labels[parts[1]] ?? 'Details',
    }
  }
  return { parent: section, label: labels[parts[0]] ?? labels[parts[1]] ?? 'Details' }
}
