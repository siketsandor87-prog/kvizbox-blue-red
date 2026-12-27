const path = require("path");
const express = require("express");
const cors = require("cors");

const app = express();
const server = require("http").Server(app);
const io = require("socket.io")(server, { path: "/connect4/socket.io", allowEIO3: true, cors: { origin: "*" } });

const rooms = {};

app.use(express.json());
app.use(cors());
app.get("/api/rooms", (req, res) => {
  res.json(rooms);
});

app.get("/api/ping", (req, res, next) => {
  res.json({ ping: "pong" });
});

io.on("connection", (socket) => {
  const id = socket.handshake.query.id;
  socket.join(id);
  socket.on("create-room", (user) => {
    try {
      rooms[user.id] = { 0: user };
      io.emit("room-created", rooms);
      socket.join(user.id);
    } catch (error) {
      console.log(error);
    }
  });
  socket.on("join-room", (roomId, user) => {
    try {
      rooms[roomId][1] = user;
      io.emit("room-created", rooms);
      socket.join(roomId);
    } catch (error) {
      console.log(error);
    }
  });
  socket.on("send-turn", (roomId, state) => {
    try {
      socket.to(roomId).emit("turn", state);
    } catch (error) {
      console.log(error);
    }
  });
  socket.on("close-room", () => {
    try {
      delete rooms[id];
      io.emit("room-created", rooms);
    } catch (error) {
      console.log(error);
    }
  });
  socket.on("disconnect", () => {
    try {
      delete rooms[id];
      io.emit("room-created", rooms);
    } catch (error) {
      console.log(error);
    }
  });
});

const BUILD_DIR = path.join(__dirname, "client", "build");
app.use(express.static(BUILD_DIR));
app.get("*", (req, res) => res.sendFile(path.join(BUILD_DIR, "index.html")));

const PORT = process.env.PORT || 3112;
const HOST = process.env.HOST || "127.0.0.1";
server.listen(PORT, HOST, () => {
  console.log(`Connect4 listening on http://${HOST}:${PORT}`);
});
