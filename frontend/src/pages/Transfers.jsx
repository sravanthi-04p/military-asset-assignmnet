// pages/Transfers.jsx
import React, { useEffect, useState, useCallback } from 'react';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export const Transfers = () => {
  const { user } = useAuth();
  const [transfers, setTransfers] = useState([]);
  const [bases, setBases] = useState([]);
  const [equipmentTypes, setEquipmentTypes] = useState([]);
  const [form, setForm] = useState({ sourceBaseId: '', destinationBaseId: '', equipmentTypeId: '', quantity: '' });
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const canCreate = user?.role === 'ADMIN' || user?.role === 'LOGISTICS_OFFICER';

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [transfersRes, basesRes, typesRes] = await Promise.all([
        api.get('/transfers'),
        api.get('/assets/bases'),
        api.get('/assets/equipment-types')
      ]);
      setTransfers(transfersRes.data);
      setBases(basesRes.data);
      setEquipmentTypes(typesRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load transfers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    try {
      await api.post('/transfers', {
        sourceBaseId: Number(form.sourceBaseId),
        destinationBaseId: Number(form.destinationBaseId),
        equipmentTypeId: Number(form.equipmentTypeId),
        quantity: Number(form.quantity)
      });
      setMessage('Transfer completed successfully.');
      setForm({ sourceBaseId: '', destinationBaseId: '', equipmentTypeId: '', quantity: '' });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete transfer.');
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Transfers</h1>

      {canCreate && (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm p-4 flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Source Base</label>
            <select
              required
              value={form.sourceBaseId}
              onChange={(e) => setForm((f) => ({ ...f, sourceBaseId: e.target.value }))}
              className="border border-slate-300 rounded-md px-3 py-1.5 text-sm min-w-[160px]"
            >
              <option value="">Select base</option>
              {bases.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Destination Base</label>
            <select
              required
              value={form.destinationBaseId}
              onChange={(e) => setForm((f) => ({ ...f, destinationBaseId: e.target.value }))}
              className="border border-slate-300 rounded-md px-3 py-1.5 text-sm min-w-[160px]"
            >
              <option value="">Select base</option>
              {bases.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Equipment</label>
            <select
              required
              value={form.equipmentTypeId}
              onChange={(e) => setForm((f) => ({ ...f, equipmentTypeId: e.target.value }))}
              className="border border-slate-300 rounded-md px-3 py-1.5 text-sm min-w-[180px]"
            >
              <option value="">Select equipment</option>
              {equipmentTypes.map((et) => (
                <option key={et.id} value={et.id}>{et.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Quantity</label>
            <input
              type="number"
              min="1"
              required
              value={form.quantity}
              onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
              className="border border-slate-300 rounded-md px-3 py-1.5 text-sm w-28"
            />
          </div>
          <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md text-sm font-medium">
            Initiate Transfer
          </button>
        </form>
      )}

      {message && <p className="text-sm text-emerald-600">{message}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="bg-white rounded-lg shadow-sm overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
            <tr>
              <th className="px-4 py-2 text-left">Date</th>
              <th className="px-4 py-2 text-left">From</th>
              <th className="px-4 py-2 text-left">To</th>
              <th className="px-4 py-2 text-left">Equipment</th>
              <th className="px-4 py-2 text-right">Quantity</th>
              <th className="px-4 py-2 text-left">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && (
              <tr><td colSpan="6" className="px-4 py-4 text-center text-slate-400">Loading...</td></tr>
            )}
            {!loading && transfers.length === 0 && (
              <tr><td colSpan="6" className="px-4 py-4 text-center text-slate-400">No transfers recorded yet.</td></tr>
            )}
            {transfers.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-2">{new Date(t.created_at).toLocaleString()}</td>
                <td className="px-4 py-2">{t.source_base}</td>
                <td className="px-4 py-2">{t.destination_base}</td>
                <td className="px-4 py-2">{t.equipment_name}</td>
                <td className="px-4 py-2 text-right">{t.quantity}</td>
                <td className="px-4 py-2">
                  <span className="inline-block px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-700">
                    {t.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Transfers;
