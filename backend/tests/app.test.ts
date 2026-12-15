import express from 'express';
import request from 'supertest';
import { it, expect } from 'vitest';
import { app } from '../src/app.ts';
import { handleError } from '../src/middleware/errors.ts';
import { readPort } from '../src/config/env.ts';

it('reports application availability only', async () => {
  await request(app)
    .get('/api/v1/health')
    .expect('Content-Type', /json/)
    .expect('Cache-Control', 'no-store')
    .expect((res) => {
      expect(res.headers).not.toHaveProperty('x-powered-by');
    })
    .expect(200, { status: 'ok' });
});

it('returns a generic 404 without reflecting request data', async () => {
  await request(app)
    .get('/api/v1/missing?data=private-marker')
    .expect(404, { error: { code: 'NOT_FOUND', message: 'Route not found.' } });
});

it('keeps exception details out of responses', async () => {
  const fixture = express();
  fixture.get('/', () => {
    throw new Error('private-marker');
  });
  fixture.use(handleError);
  await request(fixture)
    .get('/')
    .expect(500, {
      error: { code: 'INTERNAL_ERROR', message: 'Something went wrong.' },
    });
});

it('defaults the port and validates overrides', () => {
  expect(readPort()).toBe(3000);
  expect(readPort('1')).toBe(1);
  expect(readPort('65535')).toBe(65535);
  const invalidPorts = [
    '',
    '0',
    '65536',
    '42x',
    '1.5',
    ' ',
    ' 42',
    '42 ',
    '-1',
    '01',
    '03000',
  ];
  for (const invalid of invalidPorts)
    expect(() => readPort(invalid)).toThrow(/PORT/);
});
