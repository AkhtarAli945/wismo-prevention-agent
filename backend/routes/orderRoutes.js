const express = require("express");
const router = express.Router();
const {
  getOrders,
  getOrderById,
  getEscalationQueue,
  resolveOrder,
  seedOrders,
} = require("../controllers/orderController");

router.get("/escalations/queue", getEscalationQueue);
router.get("/", getOrders);
router.get("/:id", getOrderById);
router.patch("/:id/resolve", resolveOrder);
router.post("/seed", seedOrders);

module.exports = router;
