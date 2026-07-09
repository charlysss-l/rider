const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/auth.controller");
const { requireAuth, requireRole } = require("../middlewares/auth.middleware");

router.post("/register", register);
router.post("/login", login);

//Protected test route
router.get("/me", requireAuth, (req, res) => {
    res.json({ message: "You are authenticated", user: req.user });
});

//Temporary test route
router.get("/admin-only-route", requireAuth, requireRole("admin"), (req, res) => {
    res.json({ message: "Welcome, admin"});
});

module.exports = router;
