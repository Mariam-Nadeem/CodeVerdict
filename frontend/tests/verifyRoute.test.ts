import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { matchRoutes } from 'react-router-dom'
import { tokenFromFragment } from '../src/components/auth/useUrlFragmentToken.ts'
import { EMAIL_VERIFICATION_LINK_PATH, EMAIL_VERIFICATION_PATH } from '../src/routes/authPaths.ts'

const verificationRouteConfig = [
  { path: '/auth', children: [{ path: EMAIL_VERIFICATION_PATH }] },
  { path: EMAIL_VERIFICATION_LINK_PATH, children: [{ index: true }] },
]

describe('email verification route', () => {
  it('matches the backend email link path while preserving the canonical frontend route', () => {
    const aliasMatches = matchRoutes(verificationRouteConfig, `${EMAIL_VERIFICATION_LINK_PATH}#token=example`)
    const canonicalMatches = matchRoutes(verificationRouteConfig, `/auth/${EMAIL_VERIFICATION_PATH}`)

    assert.ok(aliasMatches)
    assert.equal(aliasMatches.at(-1)?.route.index, true)
    assert.ok(canonicalMatches)
    assert.equal(canonicalMatches.at(-1)?.route.path, EMAIL_VERIFICATION_PATH)
  })

  it('reads the token from a URL fragment without persisting it', () => {
    assert.equal(tokenFromFragment('#token=verification-token'), 'verification-token')
    assert.equal(tokenFromFragment('#other=value'), '')
  })
})
