const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middlewares/auth.middleware");
const { getMessagesForBooking } = require("../controllers/message.controller");

router.get("/:bookingId", requireAuth, getMessagesForBooking);

module.exports = router;
