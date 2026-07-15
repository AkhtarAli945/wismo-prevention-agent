require("dotenv").config();
const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");
const connectDB = require("../config/db");
const Order = require("../models/Order");

const CARRIERS = ["TCS", "Leopards Courier", "FedEx", "DHL", "Aramex", "Blue Dart"];
const EXCEPTION_TEXTS = [
  "Exception: address issue, courier attempting redelivery",
  "Package returned to sender",
  "Customs hold — additional documentation required",
  "Delivery attempt failed, no one available",
];
const NORMAL_TEXTS = ["In transit", "Out for delivery", "Arrived at sorting facility", "Departed origin facility"];

function randomStatus(daysAgo) {
  if (daysAgo > 10) return "delivered";
  if (daysAgo > 6) return faker.helpers.arrayElement(["out_for_delivery", "shipped", "delayed"]);
  if (daysAgo > 3) return faker.helpers.arrayElement(["shipped", "processing"]);
  return faker.helpers.arrayElement(["placed", "processing"]);
}

async function seed() {
  await connectDB();

  const count = Number(process.argv[2]) || 40;
  await Order.deleteMany({});

  const orders = [];

  for (let i = 0; i < count; i++) {
    const daysAgo = faker.number.int({ min: 0, max: 14 });
    const orderDate = new Date();
    orderDate.setDate(orderDate.getDate() - daysAgo);

    const expectedDeliveryDate = new Date(orderDate);
    expectedDeliveryDate.setDate(expectedDeliveryDate.getDate() + faker.number.int({ min: 3, max: 7 }));

    const status = randomStatus(daysAgo);

    // Force a healthy mix: ~20% high-risk exceptions, ~20% stale/delayed, rest normal
    const riskBucket = faker.number.int({ min: 1, max: 100 });
    let carrierStatusText = faker.helpers.arrayElement(NORMAL_TEXTS);
    let lastStatusUpdate = new Date();
    lastStatusUpdate.setHours(lastStatusUpdate.getHours() - faker.number.int({ min: 1, max: 20 }));

    if (status !== "delivered") {
      if (riskBucket <= 20) {
        carrierStatusText = faker.helpers.arrayElement(EXCEPTION_TEXTS);
        lastStatusUpdate.setHours(lastStatusUpdate.getHours() - faker.number.int({ min: 40, max: 90 }));
      } else if (riskBucket <= 40) {
        lastStatusUpdate.setHours(lastStatusUpdate.getHours() - faker.number.int({ min: 50, max: 100 }));
      }
    }

    orders.push({
      orderId: `WM-${10000 + i}`,
      customerName: faker.person.fullName(),
      customerEmail: faker.internet.email().toLowerCase(),
      customerPhone: faker.phone.number(),
      orderDate,
      expectedDeliveryDate,
      currentStatus: status,
      carrier: faker.helpers.arrayElement(CARRIERS),
      trackingNumber: faker.string.alphanumeric(12).toUpperCase(),
      carrierStatusText,
      lastStatusUpdate,
      wismoRiskScore: "none",
      orderValue: faker.number.int({ min: 15, max: 400 }),
      itemsSummary: `${faker.number.int({ min: 1, max: 4 })}x ${faker.commerce.productName()}`,
      resolutionLog: [{ action: "flagged", detail: "Order created", channel: "system" }],
    });
  }

  await Order.insertMany(orders);
  console.log(`[seed] Inserted ${orders.length} mock orders.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("[seed] Failed:", err);
  process.exit(1);
});
