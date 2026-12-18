import { createServer, connect } from 'node:net';

for (const [host, port] of [
  ['api', 3000],
  ['mailpit', 8025],
]) {
  createServer((incoming) => {
    const upstream = connect({ host, port });
    function close() {
      incoming.destroy();
      upstream.destroy();
    }
    for (const socket of [incoming, upstream]) {
      socket.on('error', close).on('close', close);
      socket.setTimeout(120000, close);
    }
    incoming.pipe(upstream).pipe(incoming);
  }).listen(port, '0.0.0.0');
}
