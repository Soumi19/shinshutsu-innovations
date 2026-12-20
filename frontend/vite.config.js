import {defineConfig} from 'vite';
import {readdirSync} from 'node:fs';
import {resolve} from 'node:path';

const proxy = {'/api': 'http://127.0.0.1:8000'};
const input = Object.fromEntries(
  readdirSync('.').filter(file => file.endsWith('.html')).map(file => [file,resolve(file)])
);
export default defineConfig({
  server: {port:5173,proxy},
  preview: {proxy},
  build: {rollupOptions:{input}}
});
