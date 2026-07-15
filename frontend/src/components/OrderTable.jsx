import React from "react";

const RISK_STYLES = {
  none: "bg-emerald-100 text-emerald-700",
  low: "bg-yellow-100 text-yellow-700",
  medium: "bg-orange-100 text-orange-700",
  high: "bg-red-100 text-red-700",
};

const STATUS_LABELS = {
  placed: "Placed",
  processing: "Processing",
  shipped: "Shipped",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  delayed: "Delayed",
  exception: "Exception",
};

export default function OrderTable({ orders, onSelect }) {
  if (!orders?.length) {
    return <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">No orders to show.</div>;
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wide">
            <tr>
              <th className="text-left px-4 py-3">Order</th>
              <th className="text-left px-4 py-3">Customer</th>
              <th className="text-left px-4 py-3">Status</th>
              <th className="text-left px-4 py-3">Risk</th>
              <th className="text-left px-4 py-3">Carrier</th>
              <th className="text-left px-4 py-3">Last Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <tr
                key={o.orderId}
                onClick={() => onSelect(o)}
                className="hover:bg-slate-50 cursor-pointer transition"
              >
                <td className="px-4 py-3 font-medium text-slate-900">{o.orderId}</td>
                <td className="px-4 py-3">{o.customerName}</td>
                <td className="px-4 py-3">{STATUS_LABELS[o.currentStatus] || o.currentStatus}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${RISK_STYLES[o.wismoRiskScore] || RISK_STYLES.none}`}>
                    {o.wismoRiskScore}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600">{o.carrier}</td>
                <td className="px-4 py-3 text-slate-500">{new Date(o.lastStatusUpdate).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
