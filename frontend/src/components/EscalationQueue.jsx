import React from "react";

export default function EscalationQueue({ orders, onResolve, onSelect }) {
  if (!orders?.length) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-slate-500">
        No orders currently escalated. The agent is handling everything on its own. 🎉
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((o) => (
        <div key={o.orderId} className="bg-white rounded-xl border border-red-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="cursor-pointer" onClick={() => onSelect(o)}>
            <p className="font-semibold text-slate-900">{o.orderId} — {o.customerName}</p>
            <p className="text-sm text-red-600">{o.escalationReason}</p>
            <p className="text-xs text-slate-500 mt-1">{o.carrier} · Last update {new Date(o.lastStatusUpdate).toLocaleString()}</p>
          </div>
          <button
            onClick={() => onResolve(o.orderId)}
            className="px-3 py-2 text-sm rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition whitespace-nowrap"
          >
            Mark Resolved
          </button>
        </div>
      ))}
    </div>
  );
}
