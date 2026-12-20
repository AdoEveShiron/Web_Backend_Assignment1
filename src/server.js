const http = require('node:http');
const config = require('./config');
const { findRoute } = require('./router');
const { HttpError, sendError } = require('./utils');

function logRequest(req, res, startedAt) {
  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    const path = req.url.split('?')[0];
    console.log(`[${new Date().toISOString()}] ${req.method} ${path} ${res.statusCode} - ${duration}ms`);
  });
}

function handleError(res, err) {
  if (res.headersSent) {
    res.end();
    return;
  }
  if (err instanceof HttpError) {
    sendError(res, err.status, err.message, err.details);
    return;
  }
  console.error(err);
  sendError(res, 500, 'Internal server error');
}

async function handleRequest(req, res) {
  logRequest(req, res, Date.now());

  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const route = findRoute(req.method, url.pathname);

    if (!route) {
      sendError(res, 404, 'Route not found');
    } else if (route.allowed) {
      sendError(res, 405, 'Method not allowed', undefined, { Allow: route.allowed.join(', ') });
    } else {
      await route.handler(req, res, { url, params: route.params });
    }
  } catch (err) {
    handleError(res, err);
  }
}

const server = http.createServer(handleRequest);

server.listen(config.port, () => {
  console.log(`Server listening on http://localhost:${config.port}`);
});

process.on('unhandledRejection', (reason) => console.error('Unhandled rejection:', reason));
process.on('uncaughtException', (err) => console.error('Uncaught exception:', err));
