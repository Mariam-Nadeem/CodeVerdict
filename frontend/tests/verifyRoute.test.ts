import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { matchRoutes } from 'react-router-dom'
import { isValidElement } from 'react'
import { tokenFromFragment } from '../src/components/auth/useUrlFragmentToken.ts'
import { emailAuthRoutes } from '../src/routes/authPaths.ts'

describe('production email route definitions', () => {
  const layout = () => null
  const invitation = () => null
  const verification = () => null
  const reset = () => null
  const { canonical, aliases } = emailAuthRoutes({ layout, invitation, verification, reset })
  const routes = [{ path: '/auth', children: canonical }, ...aliases]
  const fragment = '#token=' + 'a'.repeat(43)
  for (const [alias, canonicalPath, component] of [
    ['/invite', '/auth/accept-invitation', invitation],
    ['/verify', '/auth/verify-email', verification],
    ['/reset', '/auth/reset-password', reset],
  ] as const) {
    it(`maps ${alias} and ${canonicalPath} directly to the same page`, () => {
      for (const path of [alias, canonicalPath]) {
        const leaf = matchRoutes(routes, path + fragment)?.at(-1)?.route
        assert.ok(leaf)
        assert.equal(leaf.loader, undefined)
        assert.equal(leaf.action, undefined)
        assert.ok(isValidElement(leaf.element))
        assert.equal(leaf.element.type, component)
      }
      const parent = matchRoutes(routes, alias + fragment)?.at(0)?.route.element
      assert.ok(isValidElement(parent))
      assert.equal(parent.type, layout)
    })
  }

  it('reads only the token from a synthetic fragment', () => {
    assert.equal(tokenFromFragment(fragment), 'a'.repeat(43))
    assert.equal(tokenFromFragment('#other=value'), '')
    assert.equal(tokenFromFragment(''), '')
  })
})
