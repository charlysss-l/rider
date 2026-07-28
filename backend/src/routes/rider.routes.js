const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middlewares/auth.middleware");
const { submitDocuments, getMyProfile, toggleOnlineStatus } = require("../controllers/rider.controller");

router.put("/documents", requireAuth, requireRole("rider"), submitDocuments);
router.get("/me", requireAuth, requireRole("rider"), getMyProfile);
router.patch("/online-status", requireAuth, requireRole("rider"), toggleOnlineStatus);
module.exports = router;
