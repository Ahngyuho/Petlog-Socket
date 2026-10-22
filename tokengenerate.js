const jwt = require("jsonwebtoken");

const SECRET ="abcdefghijklmnopqrstuvwxyz0123456789abcdefghijklmnopqrstuvwxyz0123456789"; // 테스트면 직접 문자열 넣어도 됨

const token = jwt.sign(
  {
    nickname: "testUser",
    email: "test@example.com",
    enabled: true,
    idx: 1,
    userType: "USER",
  },
  SECRET,
  {
    algorithm: "HS256",
    expiresIn: "30m",
  }
);

console.log(token);