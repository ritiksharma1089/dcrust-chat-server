// server.js
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*", // for dev; restrict to your frontend domain in production
    methods: ["GET", "POST"],
  },
});

const UserSocketMap = {}; // {userId: socketId} keeps track of online users

io.on("connection", (socket) => {
  console.log("✅ A user connected:", socket.id);

  const userId = socket.handshake.query.userId;
  if (userId) UserSocketMap[userId] = socket.id;

  // Broadcast online users
  io.emit("getOnlineUsers", Object.keys(UserSocketMap));

  // Join chat room
  socket.on("join_room", (chatId) => {
    socket.join(chatId);
    console.log(`📌 User ${socket.id} joined room: ${chatId}`);
  });

  // Send message to room
  socket.on("send_message", (data) => {
    console.log("💬 New Message:", data);
    io.to(data.chatId).emit("receive_message", data);
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);
    if (userId) delete UserSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(UserSocketMap));
  });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Socket.IO server running at http://localhost:${PORT}`);
});
