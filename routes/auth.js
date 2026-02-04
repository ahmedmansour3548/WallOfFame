require("dotenv").config()

const express = require("express");
const { isAuthenticatedAdmin } = require("../utils/auth-handlers");

const router = express.Router();
router.use("/login", express.static("public", {index: "login.html"}));

router.post("/login", express.urlencoded({ extended: true }), (req, res, next) => {
    const { username, password } = req.body;
    if (username === process.env.ADMIN_USER && password === process.env.ADMIN_PASSWORD) {
        req.session.user = {
            admin: true,
            username: username
        };
        res.cookie("sessionID", req.sessionID);
        res.redirect("/admin");
    } else {
        res.send("Incorrect login details.");
    }
})

module.exports = router;
