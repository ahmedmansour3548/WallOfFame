require("dotenv").config()

const express = require("express");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const server = express();
const port = 3000;

const sessionMiddleware = session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
});
server.use(sessionMiddleware)
server.use(cookieParser());

// Serve static assets from root directory /public
server.use(express.static("public"));
// Serve AR app mounted at /app
server.use("/app", express.static("public", {index: "ar.html"}));

// Import and mount routes
const admin = require("./routes/admin");
server.use("/admin", admin);
const members = require("./routes/members");
server.use("/members", members);
const login = require("./routes/auth");
server.use("/", login);

// Start the server
server.listen(port, () => {
    console.log(`Listening on port ${port}`);
});
