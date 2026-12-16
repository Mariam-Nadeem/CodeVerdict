import { digest } from '../auth/security.ts';
import { check, str } from '../staff.ts';
export type Prompt = { version: string; instructions: string; data: string };
export type Provider = {
  model: string;
  complete: (prompt: Prompt, signal: AbortSignal) => Promise<string>;
};
// Pre-reviewed byte-exact payloads only. Never accept configuration or approvals from requests.
export function fingerprint(p: Prompt) {
  return digest(JSON.stringify([p.version, p.instructions, p.data])).toString(
    'hex',
  );
}
export function provider(
  endpoint: string,
  model: string,
  key: string,
  approved: ReadonlySet<string>,
): Provider {
  const url = new URL(endpoint);
  check(
    url.protocol === 'https:' &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash,
  );
  str(model, 128);
  str(key, 1024);
  return {
    model,
    async complete(p, signal) {
      check(
        approved.has(fingerprint(p)) && !p.data.includes(key),
        'PRIVACY_REVIEW',
        403,
      );
      const response = await fetch(url, {
        method: 'POST',
        redirect: 'error',
        signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + key,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: p.instructions },
            { role: 'user', content: p.data },
          ],
          response_format: { type: 'json_object' },
          temperature: 0,
        }),
      });
      if (!response.ok) {
        await response.body?.cancel();
        const transient =
          response.status >= 500 || [408, 429].includes(response.status);
        check(false, 'PROVIDER_REJECTED', transient ? 503 : 403);
      }
      check(response.body);
      const reader = response.body.getReader(),
        chunks: Buffer[] = [];
      let size = 0;
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          size += value.byteLength;
          check(size <= 65536);
          chunks.push(Buffer.from(value));
        }
      } finally {
        await reader.cancel();
      }
      const json = JSON.parse(Buffer.concat(chunks).toString());
      return str(json?.choices?.[0]?.message?.content, 32768);
    },
  };
}
