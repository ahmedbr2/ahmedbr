/**
 * نظام النداء الأمني — Haramain Security Comms
 * Server: Node.js + Express + Socket.io
 * Role: WebRTC Signaling + User Registry + Emergency Broadcast
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(express.static(path.join(__dirname, 'public')));

// In-memory store (replace with DB for production)
const users = new Map();  // socketId → userInfo
const callLog = [];       // call history

// ─── Socket Events ────────────────────────────────────────────────────────────
io.on('connection', (socket) => {

  // ── Join ──────────────────────────────────────────────────────────────────
  socket.on('join', (data) => {
    const { username, employeeId, role, room } = data;
    if (!username || !room) return;

    const userInfo = {
      socketId: socket.id,
      username,
      employeeId,
      role,
      room,
      speaking: false,
      joinedAt: Date.now()
    };

    users.set(socket.id, userInfo);
    socket.join(room);

    // Send list of existing users in room
    const roomPeers = [...users.values()]
      .filter(u => u.room === room && u.socketId !== socket.id);

    socket.emit('room-users', roomPeers);

    // Notify others
    socket.to(room).emit('user-joined', userInfo);

    console.log(`[JOIN] ${username} (${employeeId}) → room: ${room}`);
  });

  // ── WebRTC Signaling (relay offer/answer/ICE) ─────────────────────────────
  socket.on('signal', ({ to, signal }) => {
    socket.to(to).emit('signal', {
      from: socket.id,
      signal
    });
  });

  // ── Speaking Status ───────────────────────────────────────────────────────
  socket.on('speaking', ({ speaking, target, mode }) => {
    const user = users.get(socket.id);
    if (!user) return;

    user.speaking = speaking;

    const payload = {
      socketId: socket.id,
      username: user.username,
      speaking,
      mode,
      isPrivate: mode === 'private'
    };

    if (mode === 'private' && target && target !== 'all') {
      socket.to(target).emit('speaking', payload);
      socket.emit('speaking-ack', { target });
    } else {
      socket.to(user.room).emit('speaking', payload);
    }

    // Log call
    if (speaking) {
      callLog.push({
        from: user.username,
        empId: user.employeeId,
        mode,
        target: target === 'all' ? 'broadcast' : target,
        room: user.room,
        time: new Date().toISOString()
      });
      if (callLog.length > 500) callLog.shift();
    }
  });

  // ── Emergency ─────────────────────────────────────────────────────────────
  socket.on('emergency', () => {
    const user = users.get(socket.id);
    if (!user) return;

    // Allow any user to send emergency (supervisor check is optional in field)
    console.log(`[EMERGENCY] ${user.username} → room: ${user.room}`);

    io.to(user.room).emit('emergency', {
      socketId: socket.id,
      username: user.username,
      employeeId: user.employeeId,
      time: Date.now()
    });

    callLog.push({
      from: user.username,
      empId: user.employeeId,
      mode: 'EMERGENCY',
      target: 'ALL',
      room: user.room,
      time: new Date().toISOString()
    });
  });

  // ── Call Log (supervisor only) ────────────────────────────────────────────
  socket.on('get-log', () => {
    const user = users.get(socket.id);
    if (!user || user.role !== 'supervisor') return;
    socket.emit('call-log', callLog.slice(-50));
  });

  // ── Disconnect ────────────────────────────────────────────────────────────
  socket.on('disconnect', () => {
    const user = users.get(socket.id);
    if (user) {
      io.to(user.room).emit('user-left', {
        socketId: socket.id,
        username: user.username
      });
      console.log(`[LEAVE] ${user.username} ← room: ${user.room}`);
      users.delete(socket.id);
    }
  });
});

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/status', (req, res) => {
  res.json({
    online: users.size,
    rooms: [...new Set([...users.values()].map(u => u.room))],
    calls: callLog.length
  });
});

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`\n🔊 نظام النداء الأمني — يعمل على المنفذ ${PORT}`);
  console.log(`   الرابط: http://localhost:${PORT}\n`);
});
