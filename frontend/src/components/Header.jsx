import React from "react";

export default function Header({ onSeed, onRunAgent, loading }) {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">WISMO Prevention Agent</h1>
          <p className="text-sm text-slate-500">Proactive order monitoring — fixing "Where is my order?" before it's asked</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onSeed}
            disabled={loading}
            className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 transition"
          >
            Reset Demo Data
          </button>
          <button
            onClick={onRunAgent}
            disabled={loading}
            className="px-3 py-2 text-sm rounded-lg bg-slate-900 text-white hover:bg-slate-700 disabled:opacity-50 transition"
          >
            {loading ? "Running…" : "Run Agent Cycle"}
          </button>
        </div>
      </div>
    </header>
  );
}
