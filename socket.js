const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const server = http.createServer();
const io = new Server(server, {
  path: "/socket.io",
  cors: {
    origin: "http://192.168.0.101",
    credentials: true,
  },
});


const JWT_SECRET =
  "abcdefghijklmnopqrstuvwxyz0123456789abcdefghijklmnopqrstuvwxyz0123456789";

function parseCookies(cookieHeader = "") {
  return Object.fromEntries(
    cookieHeader
      .split(";")
      .map(v => v.trim())
      .filter(Boolean)
      .map(v => {
        const idx = v.indexOf("=");
        return [v.slice(0, idx), decodeURIComponent(v.slice(idx + 1))];
      })
  );
}

// function verifyAccessToken(token) {
//   try {
//     return jwt.verify(token, JWT_SECRET, {
//       algorithms: ["HS256"],
//     });
//   } catch (err) {
//     console.error("JWT verify failed:", err.name, err.message);
//     return null;
//   }
// }

function verifyAccessToken(token) {
  try {
    return jwt.verify(token.trim(), Buffer.from(JWT_SECRET, "base64"), {
      algorithms: ["HS256"],
    });
  } catch (err) {
    console.error("JWT verify failed:", err.name, err.message);
    return null;
  }
}

const chatNsp = io.of("/chat");
chatNsp.use((socket, next) => {
  const cookieHeader = socket.handshake.headers.cookie || "";
  const parsedCookies = parseCookies(cookieHeader);
  const token = parsedCookies.ATOKEN;

  console.log("cookieHeader:", cookieHeader);
  console.log("cookie keys:", Object.keys(parsedCookies));
  console.log("token prefix:", token?.slice(0, 20));

  if (!token) {
    return next(new Error("missing token"));
  }

  const user = verifyAccessToken(token);

  if (!user) {
    return next(new Error("invalid token"));
  }

  socket.user = {
    nickname: user.nickname,
    email: user.email,
    enabled: user.enabled,
    idx: user.idx,
    userType: user.userType,
  };

  next();
});
let messageIdx = 1000;
chatNsp.on("connection", (socket) => {
  console.log("클라이언트 연결:", socket.id);

  socket.on("join-room", ({ roomId }, callback) => {
    socket.join(String(roomId));
    console.log(`${socket.id} joined room ${roomId}`);

    if (callback) {
      callback({ ok: true, roomId });
    }
  });

  socket.on("chat-message", (msg, callback) => {
    console.log("서버 수신:", msg);

    // io.to(String(msg.roomId)).emit("chat-message", msg);
    // io 에게 보내는 게 아니라 namespace 로 보냄.
    const user = socket.user;
console.log(msg.content.type);
const messageType = msg.content?.type;

  const chatMessage = {
    idx: ++messageIdx,
    roomId: msg.roomId,
    sender: user.nickname,
    senderIdx: user.idx,
    content: msg.content.message,
    type: messageType,
    createdAt: new Date().toISOString(),
  };

  chatNsp.to(String(msg.roomId)).emit("chat-message", chatMessage);

    if (callback) {
      callback({ ok: true });
    }
  });

  socket.on("disconnect", (reason) => {
    console.log(`연결 종료: ${socket.id}, reason=${reason}`);
  });
});


server.listen(3000, "0.0.0.0", () => {
  console.log("server on 3000");
});