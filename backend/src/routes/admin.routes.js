const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middlewares/auth.middleware");
const { getPendingRiders, updateRiderApproval } = require("../controllers/admin.controller");

router.get("/riders/pending", requireAuth, requireRole("admin"), getPendingRiders);
router.patch("/riders/:riderId/approval", requireAuth, requireRole("admin"), updateRiderApproval);

module.exports = router;