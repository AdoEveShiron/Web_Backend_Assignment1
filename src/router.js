const config = require('./config');
const handlers = require('./handlers');

const routes = [
  { method: 'GET', pattern: '/', handler: handlers.info },
  { method: 'GET', pattern: config.basePath, handler: handlers.list },
  { method: 'POST', pattern: config.basePath, handler: handlers.create },
  { method: 'GET', pattern: `${config.basePath}/:id`, handler: handlers.getOne },
  { method: 'PUT', pattern: `${config.basePath}/:id`, handler: handlers.replace },
  { method: 'PATCH', pattern: `${config.basePath}/:id`, handler: handlers.update },
  { method: 'DELETE', pattern: `${config.basePath}/:id`, handler: handlers.remove },
];

function splitPath(pathname) {
  return pathname.split('/').filter(Boolean);
}

function matchPath(pattern, pathname) {
  const patternParts = splitPath(pattern);
  const pathParts = splitPath(pathname);
  if (patternParts.length !== pathParts.length) return null;

  const params = {};
  for (let i = 0; i < patternParts.length; i += 1) {
    if (patternParts[i].startsWith(':')) {
      try {
        params[patternParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
      } catch {
        return null;
      }
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

function findRoute(method, pathname) {
  const allowed = [];
  for (const route of routes) {
    const params = matchPath(route.pattern, pathname);
    if (!params) continue;
    if (route.method === method) return { handler: route.handler, params };
    allowed.push(route.method);
  }
  return allowed.length > 0 ? { allowed } : null;
}

module.exports = { findRoute };
