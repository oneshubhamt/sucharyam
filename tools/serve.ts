/**
 * Serves a built folder from 127.0.0.1, which the browser treats as secure, as it does the real host:
 * for the browser journeys, the tap-time measurement, the kit gallery and the launcher of the staged app.
 * With the hosting's header rules it answers as Firebase will (`tools/hosting.ts`). Only the file types the app
 * ships are served, never anything outside the folder.
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { headersFor, type HeaderRule } from './hosting.ts';

const TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.bin': 'application/octet-stream',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

export interface Served {
  readonly origin: string;
  /** Stops answering, as a host does for a phone with no network, until `plug`. For the journeys that go offline. */
  unplug(): void;
  plug(): void;
  close(): Promise<void>;
}

export interface ServeOptions {
  /** A port of its own, or 0 for any that is free. */
  readonly port?: number;
  /** The hosting's headers; without them nothing is cached. */
  readonly rules?: readonly HeaderRule[];
}

export async function serveFolder(folder: string, { port = 0, rules }: ServeOptions = {}): Promise<Served> {
  let plugged = true;
  const server = http.createServer((request, response) => {
    if (!plugged) {
      request.socket.destroy();
      return;
    }
    const { pathname } = new URL(request.url ?? '/', 'http://127.0.0.1');
    if (pathname === '/favicon.ico') {
      response.writeHead(204).end();
      return;
    }
    const file = path.join(folder, pathname === '/' ? 'index.html' : decodeURIComponent(pathname));
    const type = TYPES[path.extname(file)];
    if (!file.startsWith(`${folder}${path.sep}`) || type === undefined || !fs.existsSync(file)) {
      response.writeHead(404).end();
      return;
    }
    const headers = rules === undefined ? { 'cache-control': 'no-store' } : Object.fromEntries(headersFor(rules, pathname));
    response.writeHead(200, { ...headers, 'content-type': type });
    fs.createReadStream(file).pipe(response);
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (address === null || typeof address !== 'object') throw new Error('The server has no address.');
  return {
    origin: `http://127.0.0.1:${String(address.port)}`,
    unplug: () => {
      plugged = false;
      server.closeAllConnections();
    },
    plug: () => {
      plugged = true;
    },
    close: () =>
      new Promise((resolve) => {
        server.closeAllConnections();
        server.close(() => {
          resolve();
        });
      }),
  };
}
