const http = require("http");
const { Server } = require("socket.io");

const server = http.createServer();
const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

io.on("connection", (socket) => {
  console.log("connected:", socket.id);

  socket.on("chat-message", (data) => {
    if (!data.roomId || !data.message) return;

    io.to(data.roomId).emit("chat-message", data);
  });

  socket.on("disconnect", () => {
    console.log("disconnected:", socket.id);
  });
});

server.listen(3000, "0.0.0.0", () => {
  console.log("server on 3000");
});