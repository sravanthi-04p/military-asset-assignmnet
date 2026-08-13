// pages/Dashboard.jsx
import React, { useEffect, useState, useCallback } from 'react';
import api from '../services/api.js';
import { StatCard } from '../components/StatCard.jsx';
import { NetMoveModal } from '../components/NetMoveModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const Dashboard = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [bases, setBases] = useState([]);
  const [equipmentTypes, setEquipmentTypes] = useState([]);
  const [filters, setFilters] = useState({ baseId: '', equipmentTypeId: '', startDate: '', endDate: '' });
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMetrics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (filters.baseId) params.baseId = filters.baseId;
      if (filters.equipmentTypeId) params.equipmentTypeId = filters.equipmentTypeId;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const { data } = await api.get('/assets/dashboard', { params });
      setMetrics(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const loadFilterOptions = async () => {
      try {
        const [basesRes, typesRes] = await Promise.all([
          api.get('/assets/bases'),
          api.get('/assets/equipment-types')
        ]);
        setBases(basesRes.data);
        setEquipmentTypes(typesRes.data);
      } catch (err) {
        // Non-fatal: dropdowns simply stay empty.
        console.error('Failed to load filter options', err);
      }
    };
    loadFilterOptions();
  }, []);

  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  const isCommander = user?.role === 'BASE_COMMANDER';

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
      </div>

      {/* Filter controls */}
      <div className="bg-white rounded-lg shadow-sm p-4 flex flex-wrap gap-4 items-end">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Base</label>
          <select
            disabled={isCommander}
            value={filters.baseId}
            onChange={(e) => setFilters((f) => ({ ...f, baseId: e.target.value }))}
            className="border border-slate-300 rounded-md px-3 py-1.5 text-sm min-w-[160px] disabled:bg-slate-100"
          >
            <option value="">All Bases</option>
            {bases.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Equipment Type</label>
          <select
            value={filters.equipmentTypeId}
            onChange={(e) => setFilters((f) => ({ ...f, equipmentTypeId: e.target.value }))}
            className="border border-slate-300 rounded-md px-3 py-1.5 text-sm min-w-[180px]"
          >
            <option value="">All Equipment</option>
            {equipmentTypes.map((et) => (
              <option key={et.id} value={et.id}>{et.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Start Date</label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
            className="border border-slate-300 rounded-md px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">End Date</label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
            className="border border-slate-300 rounded-md px-3 py-1.5 text-sm"
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {loading && <p className="text-sm text-slate-500">Loading metrics...</p>}

      {metrics && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard label="Opening Balance" value={metrics.openingBalance} color="blue" />
          <StatCard
            label="Net Movement (click for detail)"
            value={metrics.netMovement}
            color="emerald"
            onClick={() => setShowModal(true)}
          />
          <StatCard label="Assigned" value={metrics.assigned} color="amber" />
          <StatCard label="Expended" value={metrics.expended} color="rose" />
          <StatCard
            label="Closing Balance"
            value={metrics.closingBalance}
            color="blue"
            subtitle="Opening + Net Movement − Assigned − Expended"
          />
        </div>
      )}

      {showModal && <NetMoveModal metrics={metrics} onClose={() => setShowModal(false)} />}
    </div>
  );
};

export default Dashboard;
