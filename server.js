require('dotenv').config();

const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');
const Redis = require('ioredis');

// ============================================================================
// CONFIGURAÇÃO (variáveis de ambiente)
// ============================================================================
const PORT = parseInt(process.env.PORT || '3000', 10);
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
const REDIS_CHANNEL = process.env.REDIS_CHANNEL || 'global_chat';
const WS_PATH = process.env.WS_PATH || '/ws';
const RATE_LIMIT_WINDOW_MS = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '10000', 10);
const RATE_LIMIT_MAX = parseInt(process.env.RATE_LIMIT_MAX || '30', 10);
const REQUIRE_AUTH = process.env.REQUIRE_AUTH === 'true';
const AUTH_TOKEN = process.env.AUTH_TOKEN || 'dev-token';
const DIST_DIR = path.join(__dirname, 'dist');

// ============================================================================
// UTILITÁRIOS
// ============================================================================

/**
 * Escapa HTML para prevenir XSS ao renderizar mensagens no frontend.
 */
function escapeHtml(text) {
  if (typeof text !== 'string') return String(text);
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Rate limiting simples por IP (memória em memória).
 */
const rateLimitMap = new Map();
function checkRateLimit(socket) {
  const now = Date.now();
  const key = socket.remoteAddress || 'unknown';
  let record = rateLimitMap.get(key) || { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };

  if (now > record.resetAt) {
    record = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
  }

  record.count += 1;
  rateLimitMap.set(key, record);
  return record.count <= RATE_LIMIT_MAX;
}

// ============================================================================
// REDIS (com retry automático)
// ============================================================================

function createRedisClient() {
  return new Redis(REDIS_URL, {
    maxRetriesPerRequest: 3,
    retryStrategy: (times) => Math.min(times * 200, 5000),
    lazyConnect: true,
  });
}

let publisher;
let subscriber;

async function connectRedis() {
  publisher = createRedisClient();
  subscriber = createRedisClient();

  await publisher.connect();
  await subscriber.connect();
  await subscriber.subscribe(REDIS_CHANNEL);

  subscriber.on('message', (channel, message) => {
    if (channel !== REDIS_CHANNEL) return;
    try {
      const parsed = JSON.parse(message);
      broadcastToClients(parsed, JSON.stringify(parsed));
    } catch (e) {
      broadcastToClients(null, message);
    }
  });

  publisher.on('error', (err) => console.error('[Redis Publisher] erro:', err.message));
  subscriber.on('error', (err) => console.error('[Redis Subscriber] erro:', err.message));

  console.log('[Redis] Conectado com sucesso');
}

connectRedis().catch((err) => {
  console.error('[Redis] Falha ao conectar:', err.message);
  process.exit(1);
});

// ============================================================================
// SERVIDOR HTTP (health check + arquivos estáticos de produção)
// ============================================================================

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  // Health check
  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        status: 'ok',
        redis: publisher && subscriber ? 'connected' : 'disconnected',
        uptime: process.uptime(),
      })
    );
    return;
  }

  // Servir frontend (produção em dist/ ou raiz do projeto)
  if (url.pathname === '/' || url.pathname === '/index.html') {
    const indexPath = path.join(DIST_DIR, 'index.html');
    const rootIndex = path.join(__dirname, 'index.html');
    const file = fs.existsSync(indexPath) ? indexPath : rootIndex;
    if (fs.existsSync(file)) {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(fs.readFileSync(file));
      return;
    }
    res.writeHead(404);
    res.end(
      'Frontend não encontrado. Coloque um index.html na raiz ou execute `npm run build`.'
    );
    return;
  }

  // Arquivos estáticos (JS, CSS, imagens, etc.)
  const filePath = path.join(DIST_DIR, url.pathname);
  try {
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase();
      const mime = {
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.ico': 'image/x-icon',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.svg': 'image/svg+xml',
        '.woff2': 'font/woff2',
        '.woff': 'font/woff',
      }[ext] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': mime });
      res.end(fs.readFileSync(filePath));
      return;
    }
  } catch (e) {
    // ignorar e cair no 404
  }

  res.writeHead(404);
  res.end('Não encontrado');
});

// ============================================================================
// WEBSOCKET SERVER
// ============================================================================

const wss = new WebSocketServer({
  noServer: true,
  path: WS_PATH,
});

const clients = new Map(); // ws -> { id, connectedAt, ip }

function broadcastToClients(parsed, rawMessage) {
  const payload = parsed || rawMessage;
  const str = typeof payload === 'string' ? payload : JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(str);
    }
  });
}

server.on('upgrade', (req, socket, head) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname !== WS_PATH) {
    socket.destroy();
    return;
  }

  // Autenticação simples via query param ?token=xxx
  const token = url.searchParams.get('token');
  if (REQUIRE_AUTH && token !== AUTH_TOKEN) {
    socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
    socket.destroy();
    return;
  }

  // Rate limiting
  if (!checkRateLimit(socket)) {
    socket.write('HTTP/1.1 429 Too Many Requests\r\n\r\n');
    socket.destroy();
    return;
  }

  wss.handleUpgrade(req, socket, head, (ws) => {
    wss.emit('connection', ws, req);
  });
});

wss.on('connection', (ws, req) => {
  const clientId = Math.random().toString(36).substring(2, 10);
  const ip = req.socket.remoteAddress || 'unknown';
  clients.set(ws, { id: clientId, connectedAt: Date.now(), ip });
  console.log(`[WS] Cliente conectado: ${clientId} (${ip})`);

  ws.on('message', (data) => {
    const raw = data.toString();

    try {
      const parsed = JSON.parse(raw);

      // Mensagem de "digitando" (não passa pelo Redis, é repassada direta)
      if (parsed.type === 'typing') {
        wss.clients.forEach((client) => {
          if (client.readyState === 1 && client !== ws) {
            client.send(raw);
          }
        });
        return;
      }

      // Sanitizar campos de texto para prevenir XSS
      if (parsed.text) parsed.text = escapeHtml(parsed.text);
      if (parsed.sender) parsed.sender = escapeHtml(parsed.sender);

      // Metadados
      parsed.id = parsed.id || clientId;
      parsed.timestamp = parsed.timestamp || Date.now();

      publisher.publish(REDIS_CHANNEL, JSON.stringify(parsed));
    } catch (e) {
      // Fallback: não é JSON válido, envia como mensagem simples sanitizada
      const fallback = JSON.stringify({
        sender: 'Anônimo',
        text: escapeHtml(raw),
        id: clientId,
        timestamp: Date.now(),
      });
      publisher.publish(REDIS_CHANNEL, fallback);
    }
  });

  ws.on('close', () => {
    clients.delete(ws);
    console.log(`[WS] Cliente desconectado: ${clientId}`);
  });

  ws.on('error', (err) => {
    console.error(`[WS] Erro cliente ${clientId}:`, err.message);
    clients.delete(ws);
  });
});

// ============================================================================
// INICIALIZAÇÃO
// ============================================================================

server.listen(PORT, () => {
  console.log(`==========================================`);
  console.log(`  Servidor de Chat rodando na porta ${PORT}`);
  console.log(`  WebSocket: ws://localhost:${PORT}${WS_PATH}`);
  console.log(`  Health:    http://localhost:${PORT}/health`);
  console.log(`  Redis:     ${REDIS_URL}`);
  console.log(`==========================================`);
});

process.on('uncaughtException', (err) => {
  console.error('[Erro não capturado]', err);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  console.error('[Rejeição não tratada]', err);
  process.exit(1);
});

module.exports = { server, app: null };
