import http from "http";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Server } from "socket.io";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import interviewRoutes from "./routes/interviewRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json({ limit: "5mb" })); // resume PDFs, transcripts

app.use("/api/auth", authRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/resume", resumeRoutes);

app.use(errorHandler);

const server = http.createServer(app);

// Socket.io Real-Time Collaborative Setup
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Track active room counts
const roomUsers = new Map();

io.on("connection", (socket) => {
  console.log(`⚡ [Socket.io] Client connected: ${socket.id}`);

  socket.on("join_room", ({ roomId, userName, userRole }) => {
    socket.join(roomId);
    socket.roomId = roomId;
    socket.userName = userName || "Peer User";

    const count = io.sockets.adapter.rooms.get(roomId)?.size || 1;
    roomUsers.set(roomId, count);

    console.log(`👥 [Socket.io] ${userName} joined room ${roomId} (${count} connected)`);

    // Notify all clients in the room about room user count & new peer
    io.to(roomId).emit("room_users_updated", {
      userCount: count,
      userName,
      userRole: userRole || "Peer Candidate",
    });

    socket.to(roomId).emit("peer_joined", {
      userName,
      userRole: userRole || "Peer",
      socketId: socket.id,
    });
  });

  // Real-time Monaco Code Editor Synchronization
  socket.on("code_change", ({ roomId, code, sender }) => {
    socket.to(roomId).emit("code_update", { code, sender });
  });

  socket.on("language_change", ({ roomId, language, sender }) => {
    socket.to(roomId).emit("language_update", { language, sender });
  });

  // Real-time Peer Chat Messaging
  socket.on("send_peer_message", ({ roomId, sender, message }) => {
    const chatMsg = {
      id: Date.now() + Math.random().toString(),
      sender: sender || "Peer",
      message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    io.to(roomId).emit("receive_peer_message", chatMsg);
  });

  // Interviewer Real-time Evaluation Notes
  socket.on("interviewer_note_update", ({ roomId, note, sender }) => {
    socket.to(roomId).emit("interviewer_note_update", { note, sender });
  });

  socket.on("disconnect", () => {
    if (socket.roomId) {
      const count = (io.sockets.adapter.rooms.get(socket.roomId)?.size) || 0;
      roomUsers.set(socket.roomId, count);

      socket.to(socket.roomId).emit("peer_left", {
        userName: socket.userName,
        userCount: count,
      });

      io.to(socket.roomId).emit("room_users_updated", {
        userCount: count,
        userName: socket.userName,
      });
    }
    console.log(`🔌 [Socket.io] Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server & Socket.io running on port ${PORT}`));