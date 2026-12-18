import type { Request } from 'express';
import { parse } from 'csv-parse/sync';
import { check, Invalid } from './staff.ts';
export function decode(data: Buffer) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(data);
  } catch {
    throw new Invalid('ENCODING');
  }
}
export async function upload(req: Request) {
  check(Buffer.isBuffer(req.body));
  if (!req.is('multipart/form-data'))
    return {
      data: req.body as Buffer,
      type: req.get('content-type')?.split(';')[0],
    };
  try {
    const form = await new Response(new Uint8Array(req.body), {
      headers: { 'Content-Type': req.get('content-type')! },
    }).formData();
    const file = form.get('file');
    check(file instanceof File && Array.from(form.keys()).length === 1);
    return { data: Buffer.from(await file.arrayBuffer()), type: file.type };
  } catch {
    throw new Invalid('UPLOAD');
  }
}
export function csv(data: Buffer, headers: string[], max: number) {
  try {
    const rows: string[][] = parse(decode(data), {
      max_record_size: 131072,
      to: max + 2,
    });
    const first = rows.shift();
    check(
      first?.length === headers.length &&
        first.every((s, i) => s === headers[i]) &&
        rows.length &&
        rows.length <= max,
    );
    return rows.map(
      (r) =>
        Object.fromEntries(headers.map((h, i) => [h, r[i]!])) as Record<
          string,
          string
        >,
    );
  } catch {
    throw new Invalid('CSV');
  }
}
