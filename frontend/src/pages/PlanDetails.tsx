import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { getPlanById, getPlanInstallments } from '../store/slices/bnplSlice';
import { motion } from 'framer-motion';
import { CreditCard, Calendar, CheckCircle, Clock, AlertTriangle, ArrowLeft, Zap, IndianRupee } from 'lucide-react';
import toast from 'react-hot-toast';
import apiService from '../services/api';

declare global {
  interface Window {
    Razorpay: any;
  }
}

const PlanDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { currentPlan, installments, isLoading } = useSelector((state: RootState) => state.bnpl);
  const { user } = useSelector((state: RootState) => state.auth);
  const [payingId, setPayingId] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      dispatch(getPlanById(id));
      dispatch(getPlanInstallments(id));
    }
  }, [dispatch, id]);

  // Handle response shape: could be { plan, installments } or just plan
  const plan = (currentPlan as any)?.plan || currentPlan;
  const instList = Array.isArray(installments) && installments.length > 0 
    ? installments 
    : Array.isArray((currentPlan as any)?.installments) 
      ? (currentPlan as any).installments 
      : [];

  const handleSimulatePay = async (installmentId: string) => {
    setPayingId(installmentId);
    try {
      await apiService.post('/payments/simulate-pay', { installmentId });
      toast.success('Payment successful! 🎉');
      if (id) {
        dispatch(getPlanById(id));
        dispatch(getPlanInstallments(id));
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Payment failed');
    }
    setPayingId(null);
  };

  const handleRazorpayPay = async (installmentId: string, amount: number) => {
    setPayingId(installmentId);
    try {
      const res = await apiService.post<any>('/payments/create-order', { installmentId });
      const orderData = res.data.data;
      
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'BNPL Pro',
        description: `Installment Payment`,
        order_id: orderData.orderId,
        handler: async function (response: any) {
          try {
            await apiService.post('/payments/verify', {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              installmentId,
            });
            toast.success('Payment verified! 🎉');
            if (id) {
              dispatch(getPlanById(id));
              dispatch(getPlanInstallments(id));
            }
          } catch {
            toast.error('Verification failed');
          }
        },
        prefill: { name: user?.name, email: user?.email, contact: user?.phone },
        theme: { color: '#06b6d4' },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed to create order');
    }
    setPayingId(null);
  };

  if (isLoading || !plan) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const progress = plan.installmentCount > 0 ? Math.round((plan.paidInstallments / plan.installmentCount) * 100) : 0;

  return (
    <motion.div
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <Link to="/plans" className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Plans
      </Link>

      {/* Plan Header */}
      <motion.div 
        className="rounded-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-6 mb-6"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-white">{plan.productName}</h1>
            <p className="text-slate-400">{plan.merchantName}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            plan.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' :
            plan.status === 'completed' ? 'bg-blue-500/20 text-blue-400' :
            'bg-yellow-500/20 text-yellow-400'
          }`}>
            {plan.status?.toUpperCase()}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-3 rounded-xl bg-slate-900/50">
            <p className="text-xs text-slate-500">Total Amount</p>
            <p className="text-lg font-bold text-white">₹{plan.totalAmount?.toLocaleString()}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/50">
            <p className="text-xs text-slate-500">EMI Amount</p>
            <p className="text-lg font-bold text-cyan-400">₹{plan.installmentAmount?.toLocaleString()}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/50">
            <p className="text-xs text-slate-500">Total Paid</p>
            <p className="text-lg font-bold text-emerald-400">₹{plan.totalPaid?.toLocaleString()}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/50">
            <p className="text-xs text-slate-500">Remaining</p>
            <p className="text-lg font-bold text-rose-400">₹{plan.remainingBalance?.toLocaleString()}</p>
          </div>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-slate-700 rounded-full h-3">
            <motion.div
              className="h-3 rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1 }}
            />
          </div>
          <span className="text-sm text-slate-400 font-medium">{progress}%</span>
        </div>
      </motion.div>

      {/* Installment Timeline */}
      <motion.div 
        className="rounded-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-6"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-cyan-400" />
          Installment Schedule
        </h2>

        <div className="space-y-3">
          {instList.map((inst: any, index: number) => {
            const isPaid = inst.status === 'paid';
            const isOverdue = inst.status === 'overdue' || (!isPaid && new Date(inst.dueDate) < new Date());
            const isPending = !isPaid && !isOverdue;
            
            return (
              <motion.div
                key={inst.id || inst._id}
                className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                  isPaid ? 'bg-emerald-500/5 border-emerald-500/20' :
                  isOverdue ? 'bg-rose-500/5 border-rose-500/20' :
                  'bg-slate-900/50 border-slate-700/50'
                }`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    isPaid ? 'bg-emerald-500/20' : isOverdue ? 'bg-rose-500/20' : 'bg-slate-700'
                  }`}>
                    {isPaid ? <CheckCircle className="h-5 w-5 text-emerald-400" /> :
                     isOverdue ? <AlertTriangle className="h-5 w-5 text-rose-400" /> :
                     <Clock className="h-5 w-5 text-slate-400" />}
                  </div>
                  <div>
                    <p className="font-medium text-white">Installment #{inst.installmentNumber}</p>
                    <p className="text-sm text-slate-400">
                      Due: {new Date(inst.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      {isPaid && inst.paidDate && ` • Paid: ${new Date(inst.paidDate).toLocaleDateString('en-IN')}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-bold text-white">₹{inst.amount?.toLocaleString()}</p>
                    <p className={`text-xs ${isPaid ? 'text-emerald-400' : isOverdue ? 'text-rose-400' : 'text-slate-500'}`}>
                      {isPaid ? 'PAID' : isOverdue ? 'OVERDUE' : 'PENDING'}
                    </p>
                  </div>
                  {!isPaid && (
                    <div className="flex gap-2">
                      <motion.button
                        onClick={() => handleSimulatePay(inst.id || inst._id)}
                        disabled={payingId === (inst.id || inst._id)}
                        className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-500 text-white text-sm font-medium rounded-lg hover:shadow-lg hover:shadow-emerald-500/25 disabled:opacity-50 transition-all"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {payingId === (inst.id || inst._id) ? '...' : <><Zap className="h-4 w-4 inline mr-1" />Pay</>}
                      </motion.button>
                      <motion.button
                        onClick={() => handleRazorpayPay(inst.id || inst._id, inst.amount)}
                        disabled={payingId === (inst.id || inst._id)}
                        className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-sm font-medium rounded-lg hover:shadow-lg disabled:opacity-50 transition-all"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <IndianRupee className="h-4 w-4 inline mr-1" />Razorpay
                      </motion.button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default PlanDetails;
