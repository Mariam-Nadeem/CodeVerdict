import { createElement, type ComponentType } from 'react'
import type { RouteObject } from 'react-router-dom'

export function emailAuthRoutes(components: {
  layout: ComponentType
  invitation: ComponentType
  verification: ComponentType
  reset: ComponentType
}) {
  const pages = [
    { path: 'accept-invitation', alias: '/invite', page: components.invitation },
    { path: 'verify-email', alias: '/verify', page: components.verification },
    { path: 'reset-password', alias: '/reset', page: components.reset },
  ]
  return {
    canonical: pages.map(({ path, page }): RouteObject => ({ path, element: createElement(page) })),
    aliases: pages.map(({ alias, page }): RouteObject => ({
      path: alias,
      element: createElement(components.layout),
      children: [{ index: true, element: createElement(page) }],
    })),
  }
}
