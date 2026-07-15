require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const orderRoutes = require("./routes/orderRoutes");
const agentRoutes = require("./routes/agentRoutes");
const statsRoutes = require("./routes/statsRoutes");
const { startAgentCron } = require("./utils/cron");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || "http://localhost:5173" },
});

app.set("io", io);

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok", service: "wismo-prevention-agent" }));

app.use("/api/orders", orderRoutes);
app.use("/api/agent", agentRoutes);
app.use("/api/stats", statsRoutes);

io.on("connection", (socket) => {
  console.log(`[socket] Client connected: ${socket.id}`);
  socket.on("disconnect", () => console.log(`[socket] Client disconnected: ${socket.id}`));
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`[server] WISMO Prevention Agent backend running on port ${PORT}`);
    startAgentCron(io);
  });
});
