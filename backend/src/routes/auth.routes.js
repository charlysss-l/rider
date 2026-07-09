const express = require("express");
const router = express.Router();
const { register } = require("../controllers/auth.controlller");

router.post("/register", register);

module.exports = router;
