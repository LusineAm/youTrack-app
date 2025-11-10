const express = require('express');
const path = require('path');
const { createProxyMiddleware } = require('http-proxy-middleware');

const PORT = process.env.PORT ? Number(process.env.PORT) : 5173;
const YT_BASE_URL = process.env.YT_BASE_URL || '';
const YT_TOKEN = process.env.YT_TOKEN || '';

const app = express();

app.get('/', (_req, res) => {
  const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>YouTrack App Dev (Proxy)</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>body{font:14px/1.4 -apple-system, Segoe UI, Roboto, system-ui, sans-serif;margin:0;padding:16px}</style>
  </head>
  <body>
    <script src="/dist/app.js"></script>
  </body>
</html>`;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(html);
});

app.use('/dist', express.static(path.join(__dirname, 'dist')));

if (YT_BASE_URL) {
  app.use('/api', createProxyMiddleware({
    target: YT_BASE_URL.replace(/\/+$/, ''),
    changeOrigin: true,
    secure: true,
    logLevel: 'warn',
    onProxyReq(proxyReq) {
      if (YT_TOKEN) {
        proxyReq.setHeader('Authorization', `Bearer ${YT_TOKEN}`);
      }
      proxyReq.setHeader('Accept', 'application/json');
    }
  }));
}

app.listen(PORT, () => {
  console.log(`[dev-server] Listening on http://localhost:${PORT}`);
  if (YT_BASE_URL) {
    console.log(`[dev-server] Proxying /api -> ${YT_BASE_URL}/api`);
  } else {
    console.log('[dev-server] No YT_BASE_URL set -> /api proxy disabled');
  }
});
