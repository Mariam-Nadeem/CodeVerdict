import { NavLink } from 'react-router-dom'

type NavigationItemProps = {
  to: string
  label: string
  end?: boolean
}

export function NavigationItem({ to, label, end }: NavigationItemProps) {
  return (
    <NavLink
      className={({ isActive }) =>
        `navigation-item${isActive ? ' navigation-item--active' : ''}`
      }
      end={end}
      to={to}
    >
      {label}
    </NavLink>
  )
}
