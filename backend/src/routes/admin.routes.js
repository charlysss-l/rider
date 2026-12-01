const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middlewares/auth.middleware");
const{ getPendingRiders, getApprovedRiders, getRejectedRiders, updateRiderApproval } = require("../controllers/admin.controller");
const { getSettings, updateCommissionRate } = require("../controllers/settings.controller");
const { getStats, getRideStats, getRevenue } = require("../controllers/dashboard.controller");

router.get("/riders/pending", requireAuth, requireRole("admin"), getPendingRiders);
router.get("/riders/approved", requireAuth, requireRole("admin"), getApprovedRiders);
router.get("/riders/rejected", requireAuth, requireRole("admin"), getRejectedRiders);
router.patch("/riders/:riderId/approval", requireAuth, requireRole("admin"), updateRiderApproval);
router.get("/settings", requireAuth, requireRole("admin"), getSettings);
router.patch("/settings/commission", requireAuth, requireRole("admin"), updateCommissionRate);
router.get("/dashboard/stats", requireAuth, requireRole("admin"), getStats);
router.get("/dashboard/revenue", requireAuth, requireRole("admin"), getRevenue);
router.get("/dashboard/rides", requireAuth, requireRole("admin"), getRideStats);

module.exports = router;
