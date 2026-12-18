import { expect, it } from 'vitest';
import { randomBytes } from 'node:crypto';
import { compare, testCase } from '../src/problems/content.ts';
import { open, seal } from '../src/seal.ts';
import { smtp } from '../src/mail/smtp.ts';
import { render } from '../src/mail/outbox.ts';
import { csv } from '../src/uploads.ts';
import { unpack } from '../src/problems/import.ts';
import { person } from '../src/admin/accounts.ts';
it('preserves every byte in exact comparison', () => {
  expect(compare('a ', 'a', { mode: 'exact' })).toBe(false);
  expect(compare('a\n', 'a\n', { mode: 'exact' })).toBe(true);
});
it('defaults to per-line trailing whitespace with significant final newline', () => {
  expect(compare('a  \r\nb\t', 'a\nb')).toBe(true);
  expect(compare(' a', 'a')).toBe(false);
  expect(compare('a', 'a\n')).toBe(false);
});
it('compares tokens with exact boundaries', () => {
  expect(compare('a\tb', ' a\nb ', { mode: 'tokens' })).toBe(true);
  expect(compare('a b', 'ab', { mode: 'tokens' })).toBe(false);
});
it('supports absolute and relative tolerances and rejects non-finite and partial numbers', () => {
  const mode = { mode: 'float', absTol: 0.001, relTol: 0.01 } as const;
  expect(compare('0 100', '1e-4 101', mode)).toBe(true);
  for (const bad of ['NaN', '1x', 'Infinity', '1e309', '0.97', '1 2'])
    expect(compare('1', bad, mode)).toBe(false);
});
it('rejects invalid cases and privilege escalation in account input', () => {
  for (const weight of [-1, Infinity, '1'])
    expect(() =>
      testCase({ input: '', expected: '', visibility: 'hidden', weight }),
    ).toThrow();
  expect(() =>
    person({
      name: 'Test',
      role: 'Admin',
      email: 'a@example.test',
      invite: true,
    }),
  ).toThrow();
});
it('accepts quoted CSV and rejects invalid UTF-8, headers and excessive rows', () => {
  const headers = ['name', 'email'];
  expect(
    csv(Buffer.from('name,email\n"A,B",a@example.test'), headers, 1)[0]?.name,
  ).toBe('A,B');
  for (const data of [
    Buffer.from([255]),
    Buffer.from('other,email\nx,y'),
    Buffer.from('name,email\na,b\nc,d'),
  ])
    expect(() => csv(data, headers, 1)).toThrow();
});
it('rejects changed ciphertext and cross-record substitution', () => {
  const k = randomBytes(32),
    data = seal(k, 'a', 'sensitive');
  expect(open(k, 'a', data)).toBe('sensitive');
  expect(() => open(k, 'b', data)).toThrow();
  data[0] = data[0]! ^ 1;
  expect(() => open(k, 'a', data)).toThrow();
});
it('rejects plaintext external SMTP and renders fixed message templates', () => {
  expect(() =>
    smtp({
      SMTP_HOST: 'external.test',
      SMTP_PORT: '1025',
      SMTP_FROM: 'from@example.test',
    }),
  ).toThrow();
  for (const purpose of ['reset', 'invite', 'verify'] as const) {
    const result = render(
      {
        purpose,
        token: 'marker',
        email: 'to@example.test',
        expires: new Date(0),
      },
      'https://localhost',
    );
    expect(result.to).toBe('to@example.test');
    expect(result.subject.length).toBeGreaterThan(5);
    expect(result.text).toContain('/' + purpose + '#token=marker');
  }
  expect(
    render(
      { purpose: 'welcome', email: 'to@example.test' },
      'https://localhost',
    ).text,
  ).not.toContain('token');
});
it('reads a bounded cases manifest and rejects links, traversal and invalid archives', async () => {
  expect(
    (
      await unpack(
        Buffer.from(
          'UEsDBBQAAAAIAAAAIQApu0wNBAAAAAIAAAAKAAAAY2FzZXMuanNvbouOBQBQSwECFAMUAAAACAAAACEAKbtMDQQAAAACAAAACgAAAAAAAAAAAAAAgAEAAAAAY2FzZXMuanNvblBLBQYAAAAAAQABADgAAAAsAAAAAAA=',
          'base64',
        ),
      )
    ).data.toString(),
  ).toBe('[]');
  await expect(
    unpack(
      Buffer.from(
        'UEsDBBQAAAAIAAAAIQApu0wNBAAAAAIAAAANAAAALi4vY2FzZXMuanNvbouOBQBQSwECFAMUAAAACAAAACEAKbtMDQQAAAACAAAADQAAAAAAAAAAAAAAgAEAAAAALi4vY2FzZXMuanNvblBLBQYAAAAAAQABADsAAAAvAAAAAAA=',
        'base64',
      ),
    ),
  ).rejects.toThrow();
  await expect(
    unpack(
      Buffer.from(
        'UEsDBBQAAAAIAAAAIQApu0wNBAAAAAIAAAAKAAAAY2FzZXMuanNvbouOBQBQSwECFAMUAAAACAAAACEAKbtMDQQAAAACAAAACgAAAAAAAAAAAAAA/6EAAAAAY2FzZXMuanNvblBLBQYAAAAAAQABADgAAAAsAAAAAAA=',
        'base64',
      ),
    ),
  ).rejects.toThrow();
  await expect(unpack(Buffer.from('AA==', 'base64'))).rejects.toThrow();
});
