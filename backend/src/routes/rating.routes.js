const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middlewares/auth.middleware");
const { submitRating, getRatingsForUser } = require("../controllers/rating.controller");

router.post("/", requireAuth, submitRating);
router.get("/user/:userId", requireAuth, getRatingsForUser);

module.exports = router;
