# WISMO Prevention Agent

A full-stack MERN application where an AI agent proactively monitors e-commerce order statuses and messages customers about delays **before** they ask "Where is my order?" (WISMO).

Built as a portfolio project inspired by [Keeyu](https://www.keeyu.com), a Sydney-based startup building an AI Agent for proactive e-commerce operations — this project replicates the core loop of their product at a smaller scale: detect risk → resolve automatically where possible → escalate to a human with full context where not.

## Why this project exists

Most customer service tooling is reactive: a customer has to notice a problem and file a ticket before anyone acts. Proactive operations flips that — the system watches every order continuously, flags the ones at risk of becoming a "where's my order" complaint, and acts *before* the customer has to ask. This project builds a working, end-to-end example of that pattern.

## Architecture

```
┌─────────────┐      ┌──────────────────┐      ┌─────────────┐
│   Frontend  │◄────►│     Backend      │◄────►│  MongoDB    │
│ React+Vite  │ HTTP │ Express + Socket │      │  (orders)   │
│  Tailwind   │  &   │       .IO        │      └─────────────┘
└─────────────┘ WS   │                  │
                      │  ┌────────────┐  │      ┌─────────────┐
                      │  │node-cron   │──┼─────►│  Groq LLM   │
                      │  │(every 5min)│  │      │ (Llama 3.3) │
                      │  └────────────┘  │      └─────────────┘
                      │  ┌────────────┐  │      ┌─────────────┐
                      │  │agentService│──┼─────►│Resend/Twilio│
                      │  │(risk score,│  │      │ (or mock)   │
                      │  │ resolution)│  │      └─────────────┘
                      │  └────────────┘  │
                      └──────────────────┘
```

**The monitoring loop:**
1. A cron job scans all non-delivered orders on a schedule.
2. Each order is scored for WISMO risk (`none` / `low` / `medium` / `high`) based on: time since last status update, how expected delivery date compares to today, and carrier exception keywords.
3. Medium/high-risk orders get a personalized, proactively-sent status update, drafted by an LLM (Groq's Llama 3.3 70B) and delivered by email/SMS.
4. If risk stays high and unresolved, the order is escalated to a human ops queue with full context and history — never a bare "something's wrong" alert.
5. Every action is logged to the order's resolution timeline and pushed to the dashboard in real time via Socket.IO.

This mirrors the "detect → fix automatically, or hand off with everything the team needs" pattern used by proactive e-commerce operations platforms — the system tries to resolve issues itself first, and only escalates what it genuinely can't.

## Tech stack

- **Backend:** Node.js, Express, MongoDB (Mongoose), Socket.IO, node-cron
- **Frontend:** React (Vite), Tailwind CSS, Socket.IO client
- **AI:** Groq API (Llama 3.3 70B) for drafting customer messages — falls back to a clean template automatically if no API key is set, so the whole project runs with zero paid keys
- **Notifications:** Resend (email) or Twilio (SMS) — defaults to a "mock" mode that logs messages instead of sending them, for safe demoing

## Running it locally

### 1. Backend

```bash
cd backend
cp .env.example .env      # edit if you want real Mongo/Groq/notification keys
npm install
npm run seed               # generates ~40 mock orders with a mix of risk levels
npm run dev                 # starts the API + cron agent on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev                 # starts the dashboard on http://localhost:5173
```

Open `http://localhost:5173`. Click **"Run Agent Cycle"** to trigger a monitoring pass immediately (instead of waiting for the cron schedule), and watch orders get flagged, messaged, and escalated in real time.

### Running with zero API keys

The project is fully demoable with no external services configured:
- No `GROQ_API_KEY` → the agent uses a clean template message instead of an LLM call.
- `NOTIFICATION_MODE=mock` (default) → "sent" messages are logged to the backend console instead of actually emailing/texting anyone.

This makes it safe to clone, seed, and demo immediately.

## API Reference

| Method | Endpoint                        | Description                                   |
|--------|----------------------------------|------------------------------------------------|
| GET    | `/api/orders`                   | List orders, filterable by `status` / `risk`   |
| GET    | `/api/orders/:id`                | Single order with full resolution timeline     |
| GET    | `/api/orders/escalations/queue`  | Orders currently escalated to human ops        |
| PATCH  | `/api/orders/:id/resolve`        | Mark an escalated order as resolved            |
| POST   | `/api/orders/seed`               | Regenerate mock order data                     |
| POST   | `/api/agent/run`                 | Manually trigger one monitoring cycle          |
| GET    | `/api/stats`                     | Dashboard summary stats                        |

## Deployment

- **Frontend:** Vercel — set `VITE_API_URL` and `VITE_SOCKET_URL` to your deployed backend URL.
- **Backend:** Render (or any Node host) — set `MONGO_URI` to a MongoDB Atlas connection string and `CLIENT_URL` to your deployed frontend URL.

## Possible extensions

- Analytics chart of orders resolved vs. escalated over time
- Per-carrier configurable delay thresholds
- Simulated customer replies to test the agent's follow-up handling
- Real Shopify/WMS webhook ingestion instead of mock seed data
