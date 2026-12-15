import nodemailer from 'nodemailer';
import { validEmail } from '../auth/security.ts';
import type { Send } from './outbox.ts';
export function smtp(env: NodeJS.ProcessEnv): Send {
  const {
    SMTP_HOST: host,
    SMTP_FROM: from,
    SMTP_USER: user,
    SMTP_PASSWORD: pass,
  } = env;
  const local =
    env.NODE_ENV !== 'production' &&
    ['127.0.0.1', 'mailpit'].includes(host ?? '') &&
    env.SMTP_PORT === '1025';
  if (
    !host ||
    !from ||
    !validEmail(from) ||
    !/^[a-z0-9.-]+$/i.test(host) ||
    (local
      ? user || pass
      : !user || !pass || !['465', '587'].includes(env.SMTP_PORT ?? ''))
  )
    throw new Error('Invalid mail configuration');
  const transport = nodemailer.createTransport({
    host,
    port: Number(env.SMTP_PORT),
    secure: env.SMTP_PORT === '465',
    requireTLS: !local,
    ignoreTLS: local,
    auth: local ? undefined : { user: user!, pass: pass! },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 10000,
    disableFileAccess: true,
    disableUrlAccess: true,
    logger: false,
    debug: false,
  });
  return async (msg) => {
    await transport.sendMail({ from, ...msg });
  };
}
