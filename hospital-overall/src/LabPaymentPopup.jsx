import React from 'react';
import { useClinic } from './ClinicContext';
import { DollarSign, CheckCircle, X } from 'lucide-react';

export default function LabPaymentPopup() {
  const { labPaymentModal, setLabPaymentModal, collectLabPayment, labOrders, showToast } = useClinic();
  const { labId, paymentMethod } = labPaymentModal;

  // Find the lab order details
  const lab = labOrders.find((l) => l.id === labId);
  const patientName = lab ? lab.patientName : '';
  const testName = lab ? lab.testName : '';
  const orderedBy = lab ? lab.orderedBy : '';
  const amount = lab ? lab.amount : 0;

  const handleCollectPayment = (method) => {
    if (!lab || lab.status !== 'Ready' || lab.paymentStatus === 'Paid') {
      showToast('Cannot collect payment - report not eligible');
      return;
    }
    collectLabPayment(labId, method);
    showToast(`Lab payment collected via ${method}`);
    setLabPaymentModal({ open: false, labId: null, paymentMethod: 'UPI' });
  };

  const handleClose = () => {
    setLabPaymentModal({ open: false, labId: null, paymentMethod: 'UPI' });
  };

  if (!labPaymentModal.open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Collect Lab Payment</h2>
            <p className="text-sm text-slate-500">{lab ? testName : ''}</p>
          </div>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-600"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lab Details */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <div className="text-slate-500 uppercase tracking-wider text-xs mb-1">Patient</div>
            <div className="font-medium text-slate-900">{patientName}</div>
          </div>
          <div>
            <div className="text-slate-500 uppercase tracking-wider text-xs mb-1">Test</div>
            <div className="font-medium text-slate-900">{testName}</div>
          </div>
          <div>
            <div className="text-slate-500 uppercase tracking-wider text-xs mb-1">Doctor</div>
            <div className="font-medium text-slate-900">{orderedBy}</div>
          </div>
          <div>
            <div className="text-slate-500 uppercase tracking-wider text-xs mb-1">Fee / Subtotal</div>
            <div className="font-bold text-slate-900">₹{Number(amount).toFixed(2)}</div>
          </div>
          <div>
            <div className="text-slate-500 uppercase tracking-wider text-xs mb-1">GST</div>
            <div className="font-medium text-slate-900">Included</div>
          </div>
          <div>
            <div className="text-slate-500 uppercase tracking-wider text-xs mb-1">Total Amount</div>
            <div className="font-extrabold text-2xl text-[#1E40AF]">₹{Number(amount).toFixed(2)}</div>
          </div>
        </div>

        {/* Payment Method Selection */}
        <div className="space-y-3 mb-8">
          <div>
            <input
              type="radio"
              name="payment-method"
              value="UPI"
              checked={paymentMethod === 'UPI'}
              onChange={() => setLabPaymentModal((prev) => ({ ...prev, paymentMethod: 'UPI' }))}
              className="rounded border-slate-300 text-[#1E40AF] cursor-pointer"
            />
            <span className="ml-2 text-slate-700">UPI / QR Code</span>
          </div>
          <div>
            <input
              type="radio"
              name="payment-method"
              value="Cash"
              checked={paymentMethod === 'Cash'}
              onChange={() => setLabPaymentModal((prev) => ({ ...prev, paymentMethod: 'Cash' }))}
              className="rounded border-slate-300 text-[#1E40AF] cursor-pointer"
            />
            <span className="ml-2 text-slate-700">Cash</span>
          </div>
          <div>
            <input
              type="radio"
              name="payment-method"
              value="Card"
              checked={paymentMethod === 'Card'}
              onChange={() => setLabPaymentModal((prev) => ({ ...prev, paymentMethod: 'Card' }))}
              className="rounded border-slate-300 text-[#1E40AF] cursor-pointer"
            />
            <span className="ml-2 text-slate-700">Card</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-6 border-t border-slate-100">
          <button
            onClick={() => handleCollectPayment(paymentMethod)}
            className="flex-1 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E40AF] text-white font-bold text-sm hover:bg-[#1E3A8A] shadow-md"
          >
            <DollarSign className="w-3.5 h-3.5" /> Collect Payment
          </button>
          <button
            onClick={handleClose}
            className="flex-1 flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-medium shadow-sm"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}