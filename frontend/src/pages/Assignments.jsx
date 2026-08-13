// pages/Assignments.jsx
import React, { useEffect, useState, useCallback } from 'react';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export const Assignments = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState('assignments'); // 'assignments' | 'expenditures'
  const [assignments, setAssignments] = useState([]);
  const [expenditures, setExpenditures] = useState([]);
  const [bases, setBases] = useState([]);
  const [equipmentTypes, setEquipmentTypes] = useState([]);
  const [assignForm, setAssignForm] = useState({ baseId: '', equipmentTypeId: '', quantity: '', assignedTo: '' });
  const [expendForm, setExpendForm] = useState({ baseId: '', equipmentTypeId: '', quantity: '', reason: '' });
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const canCreate = user?.role === 'ADMIN' || user?.role === 'BASE_COMMANDER';

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [assignRes, expendRes, basesRes, typesRes] = await Promise.all([
        api.get('/assignments'),
        api.get('/expenditures'),
        api.get('/assets/bases'),
        api.get('/assets/equipment-types')
      ]);
      setAssignments(assignRes.data);
      setExpenditures(expendRes.data);
      setBases(basesRes.data);
      setEquipmentTypes(typesRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    try {
      await api.post('/assignments', {
        baseId: Number(assignForm.baseId),
        equipmentTypeId: Number(assignForm.equipmentTypeId),
        quantity: Number(assignForm.quantity),
        assignedTo: assignForm.assignedTo
      });
      setMessage('Assignment recorded successfully.');
      setAssignForm({ baseId: '', equipmentTypeId: '', quantity: '', assignedTo: '' });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record assignment.');
    }
  };

  const handleExpendSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    try {
      await api.post('/expenditures', {
        baseId: Number(expendForm.baseId),
        equipmentTypeId: Number(expendForm.equipmentTypeId),
        quantity: Number(expendForm.quantity),
        reason: expendForm.reason
      });
      setMessage('Expenditure recorded successfully.');
      setExpendForm({ baseId: '', equipmentTypeId: '', quantity: '', reason: '' });
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record expenditure.');
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Assignments & Expenditures</h1>

      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setTab('assignments')}
          className={`px-4 py-2 text-sm font-medium border-b-2 ${
            tab === 'assignments' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500'
          }`}
        >
          Assignments
        </button>
        <button
          onClick={() => setTab('expenditures')}
          className={`px-4 py-2 text-sm font-medium border-b-2 ${
            tab === 'expenditures' ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500'
          }`}
        >
          Expenditures
        </button>
      </div>

      {message && <p className="text-sm text-emerald-600">{message}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {tab === 'assignments' && (
        <>
          {canCreate && (
            <form onSubmit={handleAssignSubmit} className="bg-white rounded-lg shadow-sm p-4 flex flex-wrap gap-4 items-end">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Base</label>
                <select
                  required
                  value={assignForm.baseId}
                  onChange={(e) => setAssignForm((f) => ({ ...f, baseId: e.target.value }))}
                  className="border border-slate-300 rounded-md px-3 py-1.5 text-sm min-w-[160px]"
                >
                  <option value="">Select base</option>
                  {bases.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Equipment</label>
                <select
                  required
                  value={assignForm.equipmentTypeId}
                  onChange={(e) => setAssignForm((f) => ({ ...f, equipmentTypeId: e.target.value }))}
                  className="border border-slate-300 rounded-md px-3 py-1.5 text-sm min-w-[180px]"
                >
                  <option value="">Select equipment</option>
                  {equipmentTypes.map((et) => <option key={et.id} value={et.id}>{et.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Quantity</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={assignForm.quantity}
                  onChange={(e) => setAssignForm((f) => ({ ...f, quantity: e.target.value }))}
                  className="border border-slate-300 rounded-md px-3 py-1.5 text-sm w-24"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Assigned To</label>
                <input
                  type="text"
                  required
                  placeholder="Personnel name / ID"
                  value={assignForm.assignedTo}
                  onChange={(e) => setAssignForm((f) => ({ ...f, assignedTo: e.target.value }))}
                  className="border border-slate-300 rounded-md px-3 py-1.5 text-sm w-48"
                />
              </div>
              <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                Record Assignment
              </button>
            </form>
          )}

          <div className="bg-white rounded-lg shadow-sm overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-2 text-left">Date</th>
                  <th className="px-4 py-2 text-left">Base</th>
                  <th className="px-4 py-2 text-left">Equipment</th>
                  <th className="px-4 py-2 text-right">Quantity</th>
                  <th className="px-4 py-2 text-left">Assigned To</th>
                  <th className="px-4 py-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && <tr><td colSpan="6" className="px-4 py-4 text-center text-slate-400">Loading...</td></tr>}
                {!loading && assignments.length === 0 && (
                  <tr><td colSpan="6" className="px-4 py-4 text-center text-slate-400">No assignments recorded yet.</td></tr>
                )}
                {assignments.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-2">{new Date(a.created_at).toLocaleString()}</td>
                    <td className="px-4 py-2">{a.base_name}</td>
                    <td className="px-4 py-2">{a.equipment_name}</td>
                    <td className="px-4 py-2 text-right">{a.quantity}</td>
                    <td className="px-4 py-2">{a.assigned_to}</td>
                    <td className="px-4 py-2">{a.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'expenditures' && (
        <>
          {canCreate && (
            <form onSubmit={handleExpendSubmit} className="bg-white rounded-lg shadow-sm p-4 flex flex-wrap gap-4 items-end">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Base</label>
                <select
                  required
                  value={expendForm.baseId}
                  onChange={(e) => setExpendForm((f) => ({ ...f, baseId: e.target.value }))}
                  className="border border-slate-300 rounded-md px-3 py-1.5 text-sm min-w-[160px]"
                >
                  <option value="">Select base</option>
                  {bases.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Equipment</label>
                <select
                  required
                  value={expendForm.equipmentTypeId}
                  onChange={(e) => setExpendForm((f) => ({ ...f, equipmentTypeId: e.target.value }))}
                  className="border border-slate-300 rounded-md px-3 py-1.5 text-sm min-w-[180px]"
                >
                  <option value="">Select equipment</option>
                  {equipmentTypes.map((et) => <option key={et.id} value={et.id}>{et.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Quantity</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={expendForm.quantity}
                  onChange={(e) => setExpendForm((f) => ({ ...f, quantity: e.target.value }))}
                  className="border border-slate-300 rounded-md px-3 py-1.5 text-sm w-24"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Reason (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Training exercise"
                  value={expendForm.reason}
                  onChange={(e) => setExpendForm((f) => ({ ...f, reason: e.target.value }))}
                  className="border border-slate-300 rounded-md px-3 py-1.5 text-sm w-56"
                />
              </div>
              <button type="submit" className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                Record Expenditure
              </button>
            </form>
          )}

          <div className="bg-white rounded-lg shadow-sm overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-2 text-left">Date</th>
                  <th className="px-4 py-2 text-left">Base</th>
                  <th className="px-4 py-2 text-left">Equipment</th>
                  <th className="px-4 py-2 text-right">Quantity</th>
                  <th className="px-4 py-2 text-left">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && <tr><td colSpan="5" className="px-4 py-4 text-center text-slate-400">Loading...</td></tr>}
                {!loading && expenditures.length === 0 && (
                  <tr><td colSpan="5" className="px-4 py-4 text-center text-slate-400">No expenditures recorded yet.</td></tr>
                )}
                {expenditures.map((ex) => (
                  <tr key={ex.id}>
                    <td className="px-4 py-2">{new Date(ex.created_at).toLocaleString()}</td>
                    <td className="px-4 py-2">{ex.base_name}</td>
                    <td className="px-4 py-2">{ex.equipment_name}</td>
                    <td className="px-4 py-2 text-right">{ex.quantity}</td>
                    <td className="px-4 py-2">{ex.reason || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default Assignments;
