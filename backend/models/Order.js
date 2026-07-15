const mongoose = require("mongoose");

const resolutionLogEntrySchema = new mongoose.Schema(
  {
    timestamp: { type: Date, default: Date.now },
    action: {
      type: String,
      enum: [
        "flagged",
        "auto_message_sent",
        "auto_resolved",
        "escalated",
        "resolved_by_human",
        "status_updated",
      ],
      required: true,
    },
    detail: { type: String, default: "" },
    channel: { type: String, enum: ["email", "sms", "system"], default: "system" },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerPhone: { type: String },

    orderDate: { type: Date, required: true },
    expectedDeliveryDate: { type: Date, required: true },

    currentStatus: {
      type: String,
      enum: [
        "placed",
        "processing",
        "shipped",
        "out_for_delivery",
        "delivered",
        "delayed",
        "exception",
      ],
      default: "placed",
    },

    carrier: { type: String, default: "N/A" },
    trackingNumber: { type: String, default: "" },
    carrierStatusText: { type: String, default: "" },

    lastStatusUpdate: { type: Date, default: Date.now },

    wismoRiskScore: {
      type: String,
      enum: ["none", "low", "medium", "high"],
      default: "none",
    },

    escalated: { type: Boolean, default: false },
    escalationReason: { type: String, default: "" },

    resolutionLog: [resolutionLogEntrySchema],

    orderValue: { type: Number, default: 0 },
    itemsSummary: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
