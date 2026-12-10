# 💬 Chat em Tempo Real

Sistema de chat em tempo real com arquitetura distribuída usando **Node.js**, **WebSocket** e **Redis Pub/Sub**. Dois servidores independentes (portas 3000 e 3001) sincronizam mensagens entre si via Redis, permitindo simular conversas entre usuários em servidores diferentes.

## 🚀 Funcionalidades

- 🔁 **Redis Pub/Sub** — sincronização de mensagens entre servidores distribuídos
- ⚡ **WebSocket** — comunicação em tempo real, baixa latência
- 📱 **Interface de dois iPhones** — visualize envio e recebimento lado a lado
- ✏️ **Indicador de "digitando..."** em tempo real
- 😊 **Emoji picker** integrado
- 🔄 **Reconexão automática** (até 5 tentativas)
- 🛡️ **Sanitização de mensagens** (prevenção de XSS)
- 🚦 **Rate limiting** por IP
- ❤️ **Health check** (`/health`)
- 📦 **Build de produção** com Vite

## 📁 Estrutura do Projeto

```
chat-em-tempo-real/
├── server.js              # Servidor Node.js (WebSocket + Redis + HTTP estático)
├── package.json           # Dependências e scripts
├── index.html             # Interface frontend (dois iPhones, vanilla JS)
├── dist/                  # Build de produção (gerado pelo Vite)
├── src/                   # Código-fonte React (versão alternativa)
│   ├── App.jsx
│   ├── main.jsx
│   ├── index.css
│   └── components/
│       ├── ChatCard.jsx
│       ├── ChatFeed.jsx
│       ├── ChatBubble.jsx
│       ├── EmojiPicker.jsx
│       └── TypingIndicator.jsx
├── utils/
│   └── audio.js           # Efeitos sonoros
├── vite.config.js         # Configuração do Vite
├── postcss.config.js      # Configuração do PostCSS/Tailwind
├── .env.example           # Exemplo de variáveis de ambiente
├── .gitignore
├── server.test.js         # Testes unitários
├── START.bat              # Script para iniciar tudo no Windows
└── START.ps1              # Script PowerShell para iniciar tudo no Windows
```

## 🛠️ Pré-requisitos

- [Node.js](https://nodejs.org/) (v18+)
- [Redis](https://redis.io/) (rodando na porta 6379)

## 🚀 Como rodar

### 1. Clone o repositório

```bash
git clone https://github.com/Salamandra2/Real-Time-Chat.git
cd Real-Time-Chat
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure o ambiente

```bash
cp .env.example .env
```

Edite o `.env` se necessário (porta, URL do Redis, token de auth, etc.).

### 4. Inicie o Redis

Certifique-se de que o Redis está rodando:

```bash
redis-server
```

### 5. Inicie os servidores

**Windows (PowerShell):**
```powershell
.\START.ps1
```

**Windows (Batch):**
```cmd
START.bat
```

**Manual (dois terminais separados):**
```bash
# Terminal 1
set PORT=3000 && node server.js

# Terminal 2
set PORT=3001 && node server.js
```

### 6. Acesse

Abra o navegador em:
```
http://localhost:3000
```

Dica: abra em **duas abas** para simular Alice (porta 3000) e Breneslavio (porta 3001) conversando em tempo real.

## 🧪 Testes

```bash
npm test
```

Executa testes unitários de sanitização (XSS) e rate limiting.

## 🔧 Variáveis de Ambiente (`.env`)

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `PORT` | `3000` | Porta do servidor |
| `REDIS_URL` | `redis://localhost:6379` | URL de conexão com Redis |
| `REDIS_CHANNEL` | `global_chat` | Canal Pub/Sub do Redis |
| `WS_PATH` | `/ws` | Caminho do WebSocket |
| `RATE_LIMIT_WINDOW_MS` | `10000` | Janela de rate limiting (ms) |
| `RATE_LIMIT_MAX` | `30` | Máximo de mensagens por janela |
| `REQUIRE_AUTH` | `false` | Exigir token de autenticação |
| `AUTH_TOKEN` | `dev-token` | Token para autenticação WS |
| `VITE_WS_BASE_URL` | `ws://localhost` | URL base do WebSocket (frontend) |

## 📜 Scripts Disponíveis

| Script | Descrição |
|--------|-----------|
| `npm start` | Inicia o servidor de produção |
| `npm run build` | Gera o build de produção (Vite) |
| `npm run dev` | Inicia o servidor de desenvolvimento (Vite) |
| `npm test` | Executa os testes unitários |

## 🏗️ Arquitetura

```
┌─────────────┐          ┌─────────────┐
│  iPhone A   │          │  iPhone B   │
│  Porta 3000 │          │  Porta 3001 │
└──────┬──────┘          └──────┬──────┘
       │                       │
       │  WebSocket            │  WebSocket
       ▼                       ▼
┌─────────────┐          ┌─────────────┐
│ Servidor A  │          │ Servidor B  │
│ (Node.js)   │          │ (Node.js)   │
└──────┬──────┘          └──────┬──────┘
       │  Redis Pub/Sub         │
       └──────────┬─────────────┘
                  ▼
           ┌───────────┐
           │  Redis    │
           │  6379     │
           └───────────┘
```

## 📄 Licença

ISC

---

Desenvolvido como simulação de arquitetura distribuída com Redis Pub/Sub.
