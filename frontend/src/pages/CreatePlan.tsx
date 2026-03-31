import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AppDispatch, RootState } from '../store';
import { createBnplPlan } from '../store/slices/bnplSlice';
import { motion } from 'framer-motion';
import { CreditCard, ShoppingBag, Store, FileText, Hash, Calculator, ArrowRight, Sparkles } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

interface CreatePlanForm {
  merchantName: string;
  productName: string;
  productDescription: string;
  totalAmount: number;
  downPayment: number;
  installmentCount: number;
  installmentFrequency: 'weekly' | 'bi-weekly' | 'monthly';
}

const CreatePlan: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { isLoading } = useSelector((state: RootState) => state.bnpl);
  const { user } = useSelector((state: RootState) => state.auth);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<CreatePlanForm>({
    defaultValues: { installmentCount: 3, installmentFrequency: 'monthly', downPayment: 0 }
  });

  const totalAmount = watch('totalAmount') || 0;
  const downPayment = watch('downPayment') || 0;
  const installmentCount = watch('installmentCount') || 3;
  const financedAmount = Math.max(0, totalAmount - downPayment);
  const installmentAmount = installmentCount > 0 ? Math.ceil(financedAmount / installmentCount) : 0;
  const processingFee = Math.round(financedAmount * 0.02);
  const availableCredit = (user?.maxCreditLimit || 50000) - (user?.currentCreditUsed || 0);

  const onSubmit = async (data: CreatePlanForm) => {
    if (financedAmount > availableCredit) {
      toast.error('Insufficient credit limit!');
      return;
    }
    try {
      await dispatch(createBnplPlan(data)).unwrap();
      toast.success('BNPL Plan created successfully!');
      navigate('/plans');
    } catch (err: any) {
      toast.error(err || 'Failed to create plan');
    }
  };

  const inputClass = "w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all";

  return (
    <motion.div
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div className="mb-8" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500">
            <ShoppingBag className="h-6 w-6 text-white" />
          </div>
          Create New BNPL Plan
        </h1>
        <p className="text-slate-400">Set up a new installment plan for your purchase</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <motion.div
          className="lg:col-span-2 rounded-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                  <Store className="h-4 w-4 text-cyan-400" /> Merchant Name
                </label>
                <input {...register('merchantName', { required: 'Required' })} className={inputClass} placeholder="e.g. Amazon, Flipkart" />
                {errors.merchantName && <p className="mt-1 text-sm text-rose-400">{errors.merchantName.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4 text-cyan-400" /> Product Name
                </label>
                <input {...register('productName', { required: 'Required' })} className={inputClass} placeholder="e.g. MacBook Pro, iPhone" />
                {errors.productName && <p className="mt-1 text-sm text-rose-400">{errors.productName.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                <FileText className="h-4 w-4 text-cyan-400" /> Description (optional)
              </label>
              <input {...register('productDescription')} className={inputClass} placeholder="Brief description of the purchase" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                  <Calculator className="h-4 w-4 text-cyan-400" /> Total Amount (₹)
                </label>
                <input {...register('totalAmount', { required: 'Required', min: { value: 100, message: 'Min ₹100' }, valueAsNumber: true })} type="number" className={inputClass} placeholder="Enter total amount" />
                {errors.totalAmount && <p className="mt-1 text-sm text-rose-400">{errors.totalAmount.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Down Payment (₹)</label>
                <input {...register('downPayment', { valueAsNumber: true, min: 0 })} type="number" className={inputClass} placeholder="0" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                  <Hash className="h-4 w-4 text-cyan-400" /> Number of Installments
                </label>
                <select {...register('installmentCount', { valueAsNumber: true })} className={inputClass}>
                  {[2, 3, 4, 6, 9, 12].map(n => (
                    <option key={n} value={n}>{n} installments</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Frequency</label>
                <select {...register('installmentFrequency')} className={inputClass}>
                  <option value="monthly">Monthly</option>
                  <option value="bi-weekly">Bi-Weekly</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={isLoading || financedAmount > availableCredit}
              className="w-full py-3 px-6 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isLoading ? (
                <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Creating...</>
              ) : (
                <><CreditCard className="h-5 w-5" /> Create BNPL Plan</>
              )}
            </motion.button>
          </form>
        </motion.div>

        {/* Summary Card */}
        <motion.div
          className="space-y-4"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="rounded-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-yellow-400" /> Plan Summary
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Total Amount</span>
                <span className="text-white font-medium">₹{totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Down Payment</span>
                <span className="text-white font-medium">₹{downPayment.toLocaleString()}</span>
              </div>
              <div className="border-t border-slate-700 my-2" />
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Financed Amount</span>
                <span className="text-cyan-400 font-bold">₹{financedAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Processing Fee</span>
                <span className="text-white font-medium">₹{processingFee.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Installments</span>
                <span className="text-white font-medium">{installmentCount}x</span>
              </div>
              <div className="border-t border-slate-700 my-2" />
              <div className="flex justify-between">
                <span className="text-slate-300 font-medium">Per Installment</span>
                <motion.span 
                  className="text-xl font-bold text-emerald-400"
                  key={installmentAmount}
                  initial={{ scale: 1.3 }}
                  animate={{ scale: 1 }}
                >
                  ₹{installmentAmount.toLocaleString()}
                </motion.span>
              </div>
            </div>
          </div>

          {/* Credit Info */}
          <div className="rounded-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-6">
            <h3 className="text-sm font-semibold text-slate-400 mb-3">CREDIT STATUS</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Available</span>
                <span className={`font-bold ${financedAmount > availableCredit ? 'text-rose-400' : 'text-emerald-400'}`}>
                  ₹{availableCredit.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <motion.div
                  className="h-2 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, ((user?.currentCreditUsed || 0) / (user?.maxCreditLimit || 50000)) * 100)}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </div>
              {financedAmount > availableCredit && (
                <p className="text-xs text-rose-400 mt-2">⚠️ Exceeds available credit limit</p>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default CreatePlan;
