import React, { useEffect, useState, useCallback } from "react";
import Header from "./components/Header.jsx";
import StatsPanel from "./components/StatsPanel.jsx";
import OrderTable from "./components/OrderTable.jsx";
import EscalationQueue from "./components/EscalationQueue.jsx";
import OrderDetail from "./components/OrderDetail.jsx";
import socket from "./socket.js";
import { getOrders, getEscalations, getStats, seedOrders, runAgentCycle, resolveOrder, getOrder } from "./api.js";

export default function App() {
  const [orders, setOrders] = useState([]);
  const [escalations, setEscalations] = useState([]);
  const [stats, setStats] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [tab, setTab] = useState("orders");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const refreshAll = useCallback(async () => {
    try {
      const [o, e, s] = await Promise.all([getOrders(), getEscalations(), getStats()]);
      setOrders(o.orders);
      setEscalations(e.orders);
      setStats(s);
    } catch (err) {
      console.error("Failed to refresh data:", err.message);
    }
  }, []);

  useEffect(() => {
    refreshAll();

    socket.on("order_updated", () => refreshAll());
    socket.on("cycle_complete", (summary) => {
      setToast(`Agent cycle complete — ${summary.flagged} flagged, ${summary.autoMessaged} messaged, ${summary.escalated} escalated`);
      setTimeout(() => setToast(null), 5000);
      refreshAll();
    });

    return () => {
      socket.off("order_updated");
      socket.off("cycle_complete");
    };
  }, [refreshAll]);

  const handleSeed = async () => {
    setLoading(true);
    try {
      await seedOrders(40);
      await refreshAll();
    } finally {
      setLoading(false);
    }
  };

  const handleRunAgent = async () => {
    setLoading(true);
    try {
      await runAgentCycle();
      await refreshAll();
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = async (order) => {
    const full = await getOrder(order.orderId);
    setSelectedOrder(full);
  };

  const handleResolve = async (orderId) => {
    await resolveOrder(orderId, { note: "Resolved manually by ops team", newStatus: "shipped" });
    await refreshAll();
  };

  return (
    <div className="min-h-screen">
      <Header onSeed={handleSeed} onRunAgent={handleRunAgent} loading={loading} />

      {toast && (
        <div className="fixed top-4 right-4 bg-slate-900 text-white text-sm px-4 py-2 rounded-lg shadow-lg z-30">
          {toast}
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 py-6">
        <StatsPanel stats={stats} />

        <div className="flex gap-2 mb-4 border-b border-slate-200">
          <button
            onClick={() => setTab("orders")}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition ${tab === "orders" ? "border-slate-900 text-slate-900" : "border-transparent text-slate-500"}`}
          >
            All Orders ({orders.length})
          </button>
          <button
            onClick={() => setTab("escalations")}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition ${tab === "escalations" ? "border-slate-900 text-slate-900" : "border-transparent text-slate-500"}`}
          >
            Escalation Queue ({escalations.length})
          </button>
        </div>

        {tab === "orders" ? (
          <OrderTable orders={orders} onSelect={handleSelect} />
        ) : (
          <EscalationQueue orders={escalations} onResolve={handleResolve} onSelect={handleSelect} />
        )}
      </main>

      <OrderDetail order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </div>
  );
}
