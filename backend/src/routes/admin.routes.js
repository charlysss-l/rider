const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middlewares/auth.middleware");
const{ getPendingRiders, updateRiderApproval } = require("../controllers/admin.controller");
const { getSettings, updateCommissionRate } = require("../controllers/settings.controller");
router.get("/riders/pending", requireAuth, requireRole("admin"), getPendingRiders);
router.patch("/riders/:riderId/approval", requireAuth, requireRole("admin"), updateRiderApproval);
router.get("/settings", requireAuth, requireRole("admin"), getSettings);
router.patch("/settings/commission", requireAuth, requireRole("admin"), updateCommissionRate);

module.exports = router;