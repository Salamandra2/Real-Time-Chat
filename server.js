const { WebSocketServer } = require('ws');
const Redis = require('ioredis');

const PORT = process.env.PORT || 3000;
const wss = new WebSocketServer({ port: PORT });

const publisher = new Redis();
const subscriber = new Redis();

const CHANNEL = 'global_chat';

subscriber.subscribe(CHANNEL);
subscriber.on('message', (channel, message) => {
  if (channel === CHANNEL) {
    const parsed = JSON.parse(message);
    wss.clients.forEach((client) => {
      if (client.readyState === 1) {
        client.send(message);
      }
    });
  }
});

wss.on('connection', (ws) => {
  console.log(`[Porta ${PORT}] Novo cliente conectado.`);

  ws.on('message', (data) => {
    try {
      const parsed = JSON.parse(data.toString());

      if (parsed.type === 'typing') {
        wss.clients.forEach((client) => {
          if (client.readyState === 1) {
            client.send(data.toString());
          }
        });
        return;
      }

      publisher.publish(CHANNEL, JSON.stringify(parsed));
    } catch (e) {
      publisher.publish(CHANNEL, data.toString());
    }
  });

  ws.on('close', () => {
    console.log(`[Porta ${PORT}] Cliente desconectado.`);
  });
});

console.log(`Servidor de Chat WebSocket rodando na porta ${PORT}`);