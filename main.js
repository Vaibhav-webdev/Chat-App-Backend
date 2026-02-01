import express from 'express';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Server } from 'socket.io';

const app = express();
const server = createServer(app);
const io = new Server(server);

// __dirname fix for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ✅ serve public folder (IMPORTANT)
app.use(express.static(join(__dirname, 'public')));

// optional: root route (safe)
app.get('/', (req, res) => {
  res.sendFile(join(__dirname, 'public', 'index.html'));
});

io.on('connection', (socket) => {
  console.log('New User Connected:', socket.id);

  socket.broadcast.emit('user joined', 'New User Joined!');

  socket.on('chat message', (msg) => {
    io.emit("chat message", {
      text: msg,
      senderId: socket.id,
      roomId: "room456",
      timestamp: Date(),
});

  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    socket.broadcast.emit('user disconnected', 'User Disconnected!');
  });
});

// ✅ Render requires process.env.PORT
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
