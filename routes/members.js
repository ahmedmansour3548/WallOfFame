const express = require("express");
const router = express.Router();
const { readNumMembers, readMemberParams } = require("../utils/fileio");

// Get the number of members in the content directory
router.get("/count", readNumMembers, async (req, res, next) => {
    res.send({ numMembers: req.numMembers });
});

router.get("/", readMemberParams, async (req, res, next) => {
    res.send({ params: req.paramList });
});

module.exports = router;
