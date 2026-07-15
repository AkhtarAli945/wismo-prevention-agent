import React from "react";

const ACTION_LABELS = {
  flagged: "Flagged",
  auto_message_sent: "Auto-Message Sent",
  auto_resolved: "Auto-Resolved",
  escalated: "Escalated",
  resolved_by_human: "Resolved by Human",
  status_updated: "Status Updated",
};

export default function OrderDetail({ order, onClose }) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-end sm:items-center justify-center z-20 p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg sm:rounded-xl rounded-t-2xl max-h-[85vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-100 px-5 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{order.orderId}</h2>
            <p className="text-sm text-slate-500">{order.customerName} · {order.customerEmail}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 text-xl leading-none">×</button>
        </div>

        <div className="px-5 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-slate-500">Status</p>
              <p className="font-medium">{order.currentStatus}</p>
            </div>
            <div>
              <p className="text-slate-500">Risk Score</p>
              <p className="font-medium capitalize">{order.wismoRiskScore}</p>
            </div>
            <div>
              <p className="text-slate-500">Carrier</p>
              <p className="font-medium">{order.carrier}</p>
            </div>
            <div>
              <p className="text-slate-500">Tracking #</p>
              <p className="font-medium">{order.trackingNumber}</p>
            </div>
            <div>
              <p className="text-slate-500">Order Date</p>
              <p className="font-medium">{new Date(order.orderDate).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-slate-500">Expected Delivery</p>
              <p className="font-medium">{new Date(order.expectedDeliveryDate).toLocaleDateString()}</p>
            </div>
          </div>

          <div>
            <p className="text-slate-500 text-sm mb-2">Resolution Timeline</p>
            <div className="space-y-2">
              {[...order.resolutionLog].reverse().map((entry, i) => (
                <div key={i} className="border border-slate-100 rounded-lg p-3 text-sm">
                  <div className="flex justify-between mb-1">
                    <span className="font-semibold text-slate-800">{ACTION_LABELS[entry.action] || entry.action}</span>
                    <span className="text-xs text-slate-400">{new Date(entry.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="text-slate-600">{entry.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
