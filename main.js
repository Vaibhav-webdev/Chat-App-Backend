import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import cors from "cors";

const app = express();
const server = createServer(app);

/* =======================
   EXPRESS CORS
======================= */
app.use(cors({
  origin: [
    "http://localhost:3000",
    "https://your-frontend-domain.vercel.app" // future prod
  ],
  methods: ["GET", "POST"],
  credentials: true
}));

/* =======================
   SOCKET.IO WITH CORS
======================= */
const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:3000",
      "https://your-frontend-domain.vercel.app"
    ],
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ["websocket", "polling"]
});

/* =======================
   SOCKET EVENTS
======================= */
io.on('connection', (socket) => {
  console.log('New User Connected:', socket.id);

  socket.broadcast.emit('user joined', 'New User Joined!');

  socket.on('chat message', (msg) => {
    io.emit("chat message", {
      text: msg.text,
      senderId: msg.senderId,
      timestamp: new Date().toISOString(),
    });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    socket.broadcast.emit('user disconnected', 'User Disconnected!');
  });
});

/* =======================
   SERVER LISTEN
======================= */
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
