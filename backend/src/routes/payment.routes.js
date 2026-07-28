const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middlewares/auth.middleware");
const { getMyWallet, getPaymentByBooking } = require("../controllers/payment.controller");

router.get("/wallet", requireAuth, getMyWallet);
router.get("/booking/:bookingId", requireAuth, getPaymentByBooking);

module.exports = router;
