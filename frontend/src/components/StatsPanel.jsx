import React from "react";

function StatCard({ label, value, accent }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${accent || "text-slate-900"}`}>{value}</p>
    </div>
  );
}

export default function StatsPanel({ stats }) {
  if (!stats) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
      <StatCard label="Orders Monitored" value={stats.totalOrders} />
      <StatCard label="WISMO Tickets Prevented" value={stats.wismoTicketsPrevented} accent="text-emerald-600" />
      <StatCard label="Auto-Resolution Rate" value={`${stats.autoResolutionRate}%`} accent="text-emerald-600" />
      <StatCard label="Escalated to Ops" value={stats.escalated} accent="text-red-600" />
    </div>
  );
}
