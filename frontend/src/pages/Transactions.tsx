import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, AlertTriangle, IndianRupee, FileText } from 'lucide-react';
import apiService from '../services/api';

const Transactions: React.FC = () => {
  const [payments, setPayments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await apiService.get<any>('/payments/history');
        setPayments(res.data.data || []);
      } catch (error: any) {
        console.error('Failed to fetch payment history:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <motion.div 
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Payment History</h1>
          <p className="text-slate-400">View all your past installment payments and transactions</p>
        </div>
      </div>

      <motion.div 
        className="rounded-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-6"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : payments.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="h-16 w-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg">No payment history found</p>
            <p className="text-slate-500 text-sm">Your completed payments will appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {payments.map((payment, i) => (
              <motion.div
                key={payment.id || payment._id}
                className="flex items-center justify-between p-4 rounded-xl bg-slate-900/50 border border-slate-700/50 hover:bg-slate-900/80 hover:border-slate-600 transition-all"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <CheckCircle className="h-6 w-6 text-emerald-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">
                      Installment #{payment.installmentNumber}
                      {payment.bnplPlan && ` • ${payment.bnplPlan.productName}`}
                    </p>
                    <p className="text-sm text-slate-400">
                      Paid on: {new Date(payment.paidDate).toLocaleString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                    {payment.razorpayPaymentId && (
                      <p className="text-xs text-slate-500 mt-1 font-mono">
                        Txn ID: {payment.razorpayPaymentId}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-emerald-400">
                    + ₹{payment.paidAmount?.toLocaleString()}
                  </p>
                  <span className="text-xs font-medium px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400 mt-1 inline-block">
                    SUCCESS
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default Transactions;
