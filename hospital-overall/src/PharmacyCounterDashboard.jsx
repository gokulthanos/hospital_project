import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LogOut,
  Pill,
  PackageCheck,
  PlusCircle,
  Trash2,
  Boxes,
  BarChart3,
  Printer,
  CheckCircle2,
  QrCode,
  FlaskConical,
  AlertCircle,
  CreditCard,
  Banknote,
  Smartphone,
  Clock,
  Pencil,
  Save,
  X,
} from 'lucide-react';
import { useClinic } from './ClinicContext';
import { CLINIC_INFO } from './seedData';

const SUB_TABS = [
  { id: 'counter', label: 'Pharmacy Counter', icon: Pill },
  { id: 'checking', label: 'Stock Checking', icon: PackageCheck },
  { id: 'insert', label: 'Stock Insert (+ Add)', icon: PlusCircle },
  { id: 'delete', label: 'Stock Delete', icon: Trash2 },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
];

const RX_BADGE_STYLES = {
  'NEW PRESCRIPTION': 'bg-teal-100 text-[#0F766E] border-teal-200',
  READY: 'bg-blue-100 text-blue-800 border-blue-200',
  COLLECTED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  'DOCTOR CONSULTING': 'bg-amber-100 text-amber-800 border-amber-200',
};

export default function PharmacyCounterDashboard() {
  const navigate = useNavigate();
  const {
    authUser,
    logout,
    prescriptions,
    inventory,
    kpis,
    updatePrescriptionStatus,
    markPrescriptionPaid,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    showToast,
  } = useClinic();

  const [activeTab, setActiveTab] = useState('counter');
  const [search, setSearch] = useState('');
  const [selectedRxId, setSelectedRxId] = useState(prescriptions[0]?.id || null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [includeLabAdvance, setIncludeLabAdvance] = useState(true);
  const [stockSearch, setStockSearch] = useState('');
  const [onlyLowStock, setOnlyLowStock] = useState(false);

  // Inline edit state for Inventory
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({ stock: 0, unitPrice: 0, minStock: 0 });

  // Add Stock form
  const [newStock, setNewStock] = useState({
    name: '',
    category: 'Analgesic',
    batch: 'CA26X01',
    expiry: '2028-02',
    stock: 100,
    minStock: 25,
    unitPrice: 12,
  });

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const pendingCount = prescriptions.filter(
    (r) => r.status === 'NEW PRESCRIPTION' || r.status === 'READY'
  ).length;

  const filteredRx = prescriptions.filter(
    (rx) =>
      rx.token.toLowerCase().includes(search.toLowerCase()) ||
      rx.patientName.toLowerCase().includes(search.toLowerCase()) ||
      rx.phone.includes(search)
  );

  const activeRx =
    filteredRx.find((r) => r.id === selectedRxId) || filteredRx[0] || prescriptions[0];

  const subtotal = activeRx
    ? activeRx.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0)
    : 0;
  const gst = subtotal * 0.12;
  const labAdvance = activeRx && includeLabAdvance ? activeRx.labAdvance || 0 : 0;
  const totalBill = subtotal + gst + labAdvance;

  const filteredInventory = inventory.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(stockSearch.toLowerCase()) ||
      item.category.toLowerCase().includes(stockSearch.toLowerCase()) ||
      item.sku.toLowerCase().includes(stockSearch.toLowerCase());
    const matchesLow = onlyLowStock ? item.stock <= item.minStock : true;
    return matchesSearch && matchesLow;
  });

  const handleAddStock = (e) => {
    e.preventDefault();
    if (!newStock.name.trim()) return;
    addInventoryItem(newStock);
    setNewStock({
      name: '',
      category: 'Analgesic',
      batch: 'CA26X02',
      expiry: '2028-02',
      stock: 100,
      minStock: 25,
      unitPrice: 12,
    });
    setActiveTab('inventory');
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditDraft({ stock: item.stock, unitPrice: item.unitPrice, minStock: item.minStock });
  };

  const saveEdit = (id) => {
    updateInventoryItem(id, {
      stock: Math.max(0, Number(editDraft.stock) || 0),
      unitPrice: Math.max(0, Number(editDraft.unitPrice) || 0),
      minStock: Math.max(0, Number(editDraft.minStock) || 0),
    });
    setEditingId(null);
  };

  return (
    <div className="animate-page h-[100dvh] flex flex-col bg-slate-100 overflow-hidden">
      {/* Fixed top navigation (header + sub-nav stay put; only main below scrolls) */}
      <div className="no-print sticky top-0 z-30 shrink-0">
      {/* Top Bar */}
      <header className="no-print bg-[#0F766E] text-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white text-[#0F766E] flex items-center justify-center shadow">
            <Pill className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm sm:text-base font-extrabold tracking-tight leading-none">
              ORDINENS TECH <span className="text-teal-200 font-normal">|</span> Pharmacy Counter — {CLINIC_INFO.name}
            </div>
            <div className="text-[11px] text-teal-100 mt-0.5 flex items-center gap-2">
              <span>Pharmacist: {authUser?.name || 'Anbu S.'}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                Session Active
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-1 max-w-md justify-end">
          <div className="relative flex-1 hidden sm:block max-w-xs">
            <Search className="w-4 h-4 text-teal-200 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Token / Name / Phone..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white/15 border border-white/25 rounded-xl text-white placeholder-teal-100 focus:outline-none focus:bg-white/25"
            />
          </div>

          <div className="hidden md:flex items-center gap-1.5 bg-white/15 border border-white/20 px-3 py-1.5 rounded-full text-xs font-bold">
            <Clock className="w-3.5 h-3.5 text-teal-200" />
            <span>{pendingCount} Pending Rx</span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white text-[#0F766E] hover:bg-teal-50"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Clean Top Sub-Nav Tabs */}
      <div className="no-print bg-white border-b border-slate-200 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 shadow-sm">
        <div className="flex items-center gap-1 overflow-x-auto py-2">
          {SUB_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-[#0F766E] text-white shadow-md'
                    : 'text-slate-600 hover:bg-teal-50 hover:text-[#0F766E]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="py-2 flex items-center gap-2 text-xs font-bold">
          <span className="bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1 rounded-full">
            Total Items: {inventory.length}
          </span>
          <span
            className={`px-3 py-1 rounded-full border ${
              kpis.lowStockCount > 0
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            Low Stock: {kpis.lowStockCount}
          </span>
        </div>
      </div>

      </div>

      {/* Main Content — the only vertical scroll area */}
      <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5">
        {activeTab === 'counter' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            {/* LEFT PANEL: Live Incoming Prescriptions */}
            <div className="no-print xl:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Live Incoming Prescriptions
                </h2>
                <span className="text-[11px] font-bold bg-teal-50 text-[#0F766E] px-2 py-0.5 rounded-full">
                  {filteredRx.length}
                </span>
              </div>
              <div className="divide-y divide-slate-100 max-h-[620px] overflow-y-auto">
                {filteredRx.map((rx) => {
                  const selected = activeRx?.id === rx.id;
                  return (
                    <button
                      key={rx.id}
                      onClick={() => setSelectedRxId(rx.id)}
                      className={`w-full text-left p-4 transition-all border-l-4 ${
                        selected
                          ? 'bg-teal-50/70 border-[#0F766E]'
                          : 'bg-white border-transparent hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono font-extrabold text-sm text-slate-900">
                          {rx.token}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">{rx.sentAt}</span>
                      </div>
                      <div className="font-bold text-sm text-slate-800">{rx.patientName}</div>
                      <div className="text-[11px] text-slate-500">{rx.doctorName}</div>
                      <div className="mt-2">
                        <span
                          className={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                            RX_BADGE_STYLES[rx.status] || RX_BADGE_STYLES['NEW PRESCRIPTION']
                          }`}
                        >
                          {rx.status}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CENTER PANEL: Medicine List Table & Tests Ordered */}
            <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              {activeRx ? (
                <>
                  <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-lg font-extrabold text-[#0F766E]">
                          {activeRx.token}
                        </span>
                        <span className="text-base font-bold text-slate-900">
                          {activeRx.patientName}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {activeRx.age}/{activeRx.gender[0]} · {activeRx.phone} · {activeRx.doctorName}
                      </div>
                    </div>

                    {activeRx.status === 'NEW PRESCRIPTION' && (
                      <button
                        onClick={() => updatePrescriptionStatus(activeRx.id, 'READY')}
                        className="no-print text-xs font-bold px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        Mark READY
                      </button>
                    )}
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="bg-teal-50/60 border border-teal-100 rounded-xl px-4 py-2.5 text-xs">
                      <span className="font-bold text-[#0F766E]">Diagnosis:</span>{' '}
                      <span className="text-slate-700">{activeRx.diagnosis}</span>
                    </div>

                    <div className="overflow-x-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-xs">
                        <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
                          <tr>
                            <th className="text-left px-3 py-2.5">Medicine Name</th>
                            <th className="text-center px-2 py-2.5">Qty</th>
                            <th className="text-center px-2 py-2.5">Dose</th>
                            <th className="text-center px-2 py-2.5">Days</th>
                            <th className="text-right px-2 py-2.5">Unit Price</th>
                            <th className="text-right px-3 py-2.5">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {activeRx.items.map((item, idx) => (
                            <tr key={idx}>
                              <td className="px-3 py-2.5 font-semibold text-slate-800">{item.name}</td>
                              <td className="px-2 py-2.5 text-center font-bold">{item.qty}</td>
                              <td className="px-2 py-2.5 text-center text-slate-600">{item.dose}</td>
                              <td className="px-2 py-2.5 text-center text-slate-600">{item.days}</td>
                              <td className="px-2 py-2.5 text-right text-slate-600">
                                ₹{item.unitPrice.toFixed(2)}
                              </td>
                              <td className="px-3 py-2.5 text-right font-bold text-slate-900">
                                ₹{(item.qty * item.unitPrice).toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-2.5">
                      <FlaskConical className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <div className="text-xs">
                        <div className="font-bold text-amber-900">Tests Ordered</div>
                        <div className="text-amber-800 mt-0.5">
                          {activeRx.testsOrdered?.length
                            ? activeRx.testsOrdered.join(' · ')
                            : 'No diagnostic tests ordered for this visit.'}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-10 text-center text-sm text-slate-400">
                  Select a prescription from the left queue.
                </div>
              )}
            </div>

            {/* RIGHT PANEL: Billing & Payment */}
            <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900">Billing &amp; Payment</h2>
                <span className="text-[10px] font-mono text-slate-400">
                  GST: {CLINIC_INFO.gstNumber}
                </span>
              </div>
              {activeRx && (
                <div className="p-5 space-y-4">
                  <div className="space-y-2 text-sm bg-slate-50 rounded-xl p-4 border border-slate-200">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span>
                      <span className="font-semibold">₹{subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>GST (12%)</span>
                      <span className="font-semibold">₹{gst.toFixed(2)}</span>
                    </div>
                    <label className="flex items-center justify-between text-slate-600 cursor-pointer">
                      <span className="flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={includeLabAdvance}
                          onChange={(e) => setIncludeLabAdvance(e.target.checked)}
                          className="rounded text-[#0F766E]"
                        />
                        Lab Advance (optional)
                      </span>
                      <span className="font-semibold">₹{labAdvance.toFixed(2)}</span>
                    </label>
                    <div className="border-t border-slate-200 pt-2.5 flex justify-between text-base font-extrabold text-slate-900">
                      <span>Total Bill</span>
                      <span className="text-[#0F766E]">₹{totalBill.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Payment Method Radio */}
                  <div className="no-print">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
                      Payment Method
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'UPI', icon: Smartphone },
                        { id: 'Cash', icon: Banknote },
                        { id: 'Card', icon: CreditCard },
                      ].map((m) => {
                        const Icon = m.icon;
                        const selected = paymentMethod === m.id;
                        return (
                          <label
                            key={m.id}
                            className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border-2 cursor-pointer text-xs font-bold transition-all ${
                              selected
                                ? 'border-[#0F766E] bg-teal-50 text-[#0F766E]'
                                : 'border-slate-200 text-slate-600 hover:border-slate-300'
                            }`}
                          >
                            <input
                              type="radio"
                              name="paymentMethod"
                              value={m.id}
                              checked={selected}
                              onChange={() => setPaymentMethod(m.id)}
                              className="sr-only"
                            />
                            <Icon className="w-4 h-4" />
                            {m.id}
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {paymentMethod === 'UPI' && (
                    <div className="no-print border border-dashed border-teal-300 bg-teal-50/50 rounded-xl p-4 flex items-center gap-4">
                      <div className="w-16 h-16 bg-white rounded-xl border border-slate-200 flex items-center justify-center shrink-0">
                        <QrCode className="w-11 h-11 text-slate-800" />
                      </div>
                      <div className="text-xs">
                        <div className="font-bold text-slate-900">
                          Scan to Pay ₹{totalBill.toFixed(2)}
                        </div>
                        <div className="text-slate-500 mt-0.5">UPI: cauveryclinic@upi</div>
                        <div className="text-[11px] text-emerald-700 font-semibold mt-1">
                          {activeRx.status === 'COLLECTED'
                            ? `Paid at ${activeRx.paidAt}`
                            : 'Instant verification enabled'}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeRx.status === 'COLLECTED' && activeRx.paidAt && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 text-xs text-emerald-800 font-semibold">
                      Collected via {activeRx.paymentMethod} at {activeRx.paidAt}
                    </div>
                  )}

                  <div className="no-print space-y-2.5 pt-1">
                    <button
                      onClick={() => {
                        showToast(`Printing Medicine Label & Bill for ${activeRx.token}`);
                        window.print();
                      }}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-50"
                    >
                      <Printer className="w-4 h-4" />
                      Print Medicine Label &amp; Bill
                    </button>

                    <button
                      disabled={activeRx.status === 'COLLECTED'}
                      onClick={() => markPrescriptionPaid(activeRx.id, paymentMethod, includeLabAdvance)}
                      className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-extrabold shadow-md transition-all ${
                        activeRx.status === 'COLLECTED'
                          ? 'bg-emerald-100 text-emerald-700 cursor-not-allowed shadow-none'
                          : 'bg-[#0F766E] hover:bg-[#115E59] text-white shadow-teal-900/20'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {activeRx.status === 'COLLECTED' ? 'PAID & COLLECTED ✓' : 'MARK PAID & COLLECTED'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Stock Checking / Inventory / Delete Tabs */}
        {(activeTab === 'checking' || activeTab === 'inventory' || activeTab === 'delete') && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {activeTab === 'delete'
                    ? 'Stock Delete — Remove Items'
                    : activeTab === 'checking'
                    ? 'Stock Checking & Low-Stock Filter'
                    : 'Full Pharmacy Inventory (Inline Edit)'}
                </h2>
                <p className="text-xs text-slate-500">
                  Quantities auto-deduct on billing. Click Edit to update stock, threshold, or price.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyLowStock}
                    onChange={(e) => setOnlyLowStock(e.target.checked)}
                    className="rounded text-rose-600"
                  />
                  Low Stock Only ({kpis.lowStockCount})
                </label>
                <div className="relative w-56">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={stockSearch}
                    onChange={(e) => setStockSearch(e.target.value)}
                    placeholder="Search SKU, medicine..."
                    className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="text-left px-5 py-3">SKU</th>
                    <th className="text-left px-3 py-3">Medicine</th>
                    <th className="text-left px-3 py-3">Batch / Expiry</th>
                    <th className="text-right px-3 py-3">Unit Price</th>
                    <th className="text-center px-3 py-3">Stock</th>
                    <th className="text-center px-3 py-3">Min Alert</th>
                    <th className="text-center px-3 py-3">Status</th>
                    <th className="text-right px-5 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredInventory.map((item) => {
                    const low = item.stock <= item.minStock;
                    const editing = editingId === item.id;
                    return (
                      <tr key={item.id} className={low ? 'bg-rose-50/40' : ''}>
                        <td className="px-5 py-3 font-mono text-xs text-slate-500">{item.sku}</td>
                        <td className="px-3 py-3">
                          <div className="font-semibold text-slate-900">{item.name}</div>
                          <div className="text-[11px] text-slate-500">{item.category}</div>
                        </td>
                        <td className="px-3 py-3 text-xs text-slate-500">
                          {item.batch} · {item.expiry}
                        </td>
                        <td className="px-3 py-3 text-right">
                          {editing ? (
                            <input
                              type="number" min="0"
                              step="0.5"
                              value={editDraft.unitPrice}
                              onChange={(e) => setEditDraft({ ...editDraft, unitPrice: e.target.value })}
                              className="w-20 px-2 py-1 text-xs border border-[#0F766E] rounded-lg text-right"
                            />
                          ) : (
                            `₹${item.unitPrice.toFixed(2)}`
                          )}
                        </td>
                        <td className="px-3 py-3 text-center font-extrabold">
                          {editing ? (
                            <input
                              type="number" min="0"
                              value={editDraft.stock}
                              onChange={(e) => setEditDraft({ ...editDraft, stock: e.target.value })}
                              className="w-16 px-2 py-1 text-xs border border-[#0F766E] rounded-lg text-center"
                            />
                          ) : (
                            item.stock
                          )}
                        </td>
                        <td className="px-3 py-3 text-center text-xs">
                          {editing ? (
                            <input
                              type="number" min="0"
                              value={editDraft.minStock}
                              onChange={(e) => setEditDraft({ ...editDraft, minStock: e.target.value })}
                              className="w-16 px-2 py-1 text-xs border border-[#0F766E] rounded-lg text-center"
                            />
                          ) : (
                            item.minStock
                          )}
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                              low ? 'bg-rose-100 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {low ? 'LOW STOCK' : 'OK'}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right space-x-1.5 whitespace-nowrap">
                          {editing ? (
                            <>
                              <button
                                onClick={() => saveEdit(item.id)}
                                className="inline-flex items-center gap-1 text-xs font-bold bg-[#0F766E] text-white px-2.5 py-1 rounded-lg"
                              >
                                <Save className="w-3.5 h-3.5" />
                                Save
                              </button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="inline-flex items-center text-xs font-bold border border-slate-300 text-slate-600 px-2 py-1 rounded-lg"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : activeTab === 'delete' ? (
                            <button
                              onClick={() => deleteInventoryItem(item.id)}
                              className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-lg"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          ) : (
                            <>
                              <button
                                onClick={() => startEdit(item)}
                                className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Edit
                              </button>
                              <button
                                onClick={() => updateInventoryItem(item.id, { stock: item.stock + 25 })}
                                className="text-xs font-bold text-[#0F766E] bg-teal-50 hover:bg-teal-100 px-2.5 py-1 rounded-lg"
                              >
                                +25
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Stock Insert */}
        {activeTab === 'insert' && (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-teal-50 border-b border-teal-100">
              <h2 className="text-base font-bold text-slate-900">Stock Insert — Add New Medicine</h2>
              <p className="text-xs text-slate-500">Immediately available in Doctor autocomplete &amp; Pharmacy billing.</p>
            </div>
            <form onSubmit={handleAddStock} className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700 block mb-1">Medicine Name *</label>
                <input
                  required
                  value={newStock.name}
                  onChange={(e) => setNewStock({ ...newStock, name: e.target.value })}
                  placeholder="e.g. Diclofenac 50mg"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Category</label>
                <select
                  value={newStock.category}
                  onChange={(e) => setNewStock({ ...newStock, category: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                >
                  <option>Analgesic</option>
                  <option>Antibiotic</option>
                  <option>Antacid</option>
                  <option>Antihistamine</option>
                  <option>Cardiology</option>
                  <option>Respiratory</option>
                  <option>Supplement</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Unit Price (₹)</label>
                <input
                  type="number" min="0"
                  step="0.5"
                  value={newStock.unitPrice}
                  onChange={(e) => setNewStock({ ...newStock, unitPrice: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Quantity</label>
                <input
                  type="number" min="0"
                  value={newStock.stock}
                  onChange={(e) => setNewStock({ ...newStock, stock: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Min Stock Alert</label>
                <input
                  type="number" min="0"
                  value={newStock.minStock}
                  onChange={(e) => setNewStock({ ...newStock, minStock: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Batch</label>
                <input
                  value={newStock.batch}
                  onChange={(e) => setNewStock({ ...newStock, batch: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Expiry</label>
                <input
                  value={newStock.expiry}
                  onChange={(e) => setNewStock({ ...newStock, expiry: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div className="sm:col-span-2 pt-2">
                <button
                  type="submit"
                  className="w-full bg-[#0F766E] hover:bg-[#115E59] text-white font-bold py-2.5 rounded-xl text-sm shadow-md"
                >
                  + ADD ITEM TO INVENTORY
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Reports */}
        {activeTab === 'reports' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="text-xs font-bold text-slate-500 uppercase">Prescriptions Logged</div>
              <div className="text-3xl font-extrabold text-[#0F766E] mt-2">{prescriptions.length}</div>
              <div className="text-xs text-slate-500 mt-1">
                {prescriptions.filter((r) => r.status === 'COLLECTED').length} collected · {pendingCount} pending
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="text-xs font-bold text-slate-500 uppercase">Inventory Stock Value</div>
              <div className="text-3xl font-extrabold text-slate-900 mt-2">
                ₹{inventory.reduce((s, i) => s + i.stock * i.unitPrice, 0).toLocaleString('en-IN')}
              </div>
              <div className="text-xs text-slate-500 mt-1">{inventory.length} active SKUs</div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                Low Stock Alerts
              </div>
              <div className="text-3xl font-extrabold text-rose-600 mt-2">{kpis.lowStockCount}</div>
              <div className="text-xs text-slate-500 mt-1">Reorder recommended before evening OP</div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
