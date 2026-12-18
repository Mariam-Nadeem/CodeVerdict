import { fromBufferPromise } from 'yauzl';
import { crc32 } from 'node:zlib';
import { csv, decode, upload } from '../uploads.ts';
import { check, Invalid } from '../staff.ts';
import { testCase } from './content.ts';
import type { Request } from 'express';
export async function unpack(bytes: Buffer) {
  const zip = await fromBufferPromise(bytes, {
    strictFileNames: true,
    validateEntrySizes: true,
  });
  try {
    check(zip.entryCount === 1);
    for await (const e of zip.eachEntry()) {
      const mode = (e.externalFileAttributes >>> 16) & 0xf000;
      check(
        (mode === 0 || mode === 0x8000) &&
          !(e.externalFileAttributes & 16) &&
          !e.isEncrypted() &&
          /^cases\.(json|csv)$/.test(e.fileName) &&
          e.uncompressedSize <= 1048576,
      );
      const stream = await zip.openReadStreamPromise(e);
      let size = 0;
      const parts: Buffer[] = [];
      for await (const piece of stream) {
        size += piece.length;
        check(size <= 1048576);
        parts.push(piece);
      }
      const data = Buffer.concat(parts);
      check(size === e.uncompressedSize && crc32(data) === e.crc32);
      return {
        data,
        type: e.fileName === 'cases.json' ? 'application/json' : 'text/csv',
      };
    }
    throw new Invalid();
  } finally {
    zip.close();
  }
}
export async function batch(req: Request) {
  try {
    let rows: unknown = req.body;
    if (Buffer.isBuffer(rows)) {
      let file = await upload(req);
      if (file.type === 'application/zip') file = await unpack(file.data);
      if (file.type === 'application/json')
        rows = JSON.parse(decode(file.data));
      else {
        check(file.type === 'text/csv');
        const headers = ['visibility', 'input', 'expected', 'weight'];
        const first = decode(file.data).split(/\r?\n/, 1)[0];
        if (first?.endsWith(',edge,maxSize')) headers.push('edge', 'maxSize');
        rows = csv(file.data, headers, 100).map((r) => {
          check(/^\d+(?:\.\d+)?$/.test(r.weight!));
          for (const f of [r.edge, r.maxSize])
            check(f === undefined || f === 'true' || f === 'false');
          return {
            ...r,
            weight: Number(r.weight),
            edge: r.edge === 'true',
            maxSize: r.maxSize === 'true',
          };
        });
      }
    }
    check(Array.isArray(rows) && rows.length && rows.length <= 100);
    return rows.map(testCase);
  } catch {
    throw new Invalid('INVALID_IMPORT');
  }
}
