require("dotenv").config()

const express = require("express");
const multer = require("multer");
const upload = multer({ dest: "./uploads/" });
const { parseEntry, writeNewEntry, parseEdit, writeEdit, deleteEntry } = require("../utils/admin-handlers");
const { isAuthenticatedAdmin } = require("../utils/auth-handlers");

const router = express.Router();
router.use(isAuthenticatedAdmin);
router.use(express.static("public", {index: "admin.html"}));

// Middleware for parsing uploaded file paths
const formUploads = upload.fields([
    { name: "modelFile", maxCount: 1 },
    { name: "audioFile", maxCount: 1 }
]);

// Create a new member record on form submission
router.post("/actions/new", [formUploads, parseEntry, writeNewEntry], async (req, res, next) => {
    res.setHeader("location", "/admin");
    res.sendStatus(303);
});

// Edit an existing member record
router.post("/actions/:labID", [formUploads, parseEntry, writeEdit], async (req, res, next) => {
    res.setHeader("location", "/admin");
    res.sendStatus(303);
});

// Delete a member entry by lab ID
router.delete("/actions/:labID", deleteEntry, async (req, res, next) => {
    res.status(200).send(`Member deleted at content/${req.params.labID}`);
});


module.exports = router;
