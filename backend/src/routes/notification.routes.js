const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middlewares/auth.middleware");
const { getMyNotifications, markAsRead } = require("../controllers/notification.controller");

router.get("/", requireAuth, getMyNotifications);
router.patch("/:notificationId/read", requireAuth, markAsRead);

module.exports = router;
