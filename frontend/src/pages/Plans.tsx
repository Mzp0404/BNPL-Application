import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { AppDispatch, RootState } from '../store';
import { getUserPlans } from '../store/slices/bnplSlice';
import { motion } from 'framer-motion';
import { CreditCard, Plus, ArrowRight, Calendar, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

const statusConfig: Record<string, { color: string; bg: string; icon: any }> = {
  active: { color: 'text-emerald-400', bg: 'bg-emerald-500/20', icon: Clock },
  completed: { color: 'text-blue-400', bg: 'bg-blue-500/20', icon: CheckCircle },
  pending: { color: 'text-yellow-400', bg: 'bg-yellow-500/20', icon: Clock },
  defaulted: { color: 'text-rose-400', bg: 'bg-rose-500/20', icon: AlertTriangle },
  cancelled: { color: 'text-slate-400', bg: 'bg-slate-500/20', icon: AlertTriangle },
};

const Plans: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { plans, isLoading } = useSelector((state: RootState) => state.bnpl);

  useEffect(() => {
    dispatch(getUserPlans());
  }, [dispatch]);

  const planList = Array.isArray(plans) ? plans : [];

  return (
    <motion.div 
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">My BNPL Plans</h1>
          <p className="text-slate-400">Manage your installment plans and payments</p>
        </div>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Link to="/create-plan" className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/25">
            <Plus className="h-5 w-5" /> New Plan
          </Link>
        </motion.div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : planList.length === 0 ? (
        <motion.div 
          className="text-center py-20 rounded-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700/50"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 2, repeat: Infinity }}>
            <CreditCard className="h-16 w-16 text-slate-600 mx-auto mb-4" />
          </motion.div>
          <p className="text-slate-400 text-lg mb-2">No BNPL plans yet</p>
          <p className="text-slate-500 text-sm mb-6">Create your first plan to start borrowing</p>
          <Link to="/create-plan" className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-xl">
            <Plus className="h-5 w-5" /> Create Your First Plan
          </Link>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {planList.map((plan, index) => {
            const cfg = statusConfig[plan.status] || statusConfig.pending;
            const progress = plan.installmentCount > 0 ? Math.round((plan.paidInstallments / plan.installmentCount) * 100) : 0;
            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                whileHover={{ x: 4 }}
              >
                <Link to={`/plans/${plan.id}`} className="block rounded-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 hover:border-slate-600/50 p-6 transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white">{plan.productName}</h3>
                      <p className="text-sm text-slate-400">{plan.merchantName}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${cfg.bg} ${cfg.color}`}>
                        {plan.status.toUpperCase()}
                      </span>
                      <ArrowRight className="h-5 w-5 text-slate-500" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-slate-500">Total</p>
                      <p className="text-sm font-bold text-white">₹{plan.totalAmount?.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">EMI</p>
                      <p className="text-sm font-bold text-cyan-400">₹{plan.installmentAmount?.toLocaleString()}/mo</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Paid</p>
                      <p className="text-sm font-bold text-emerald-400">₹{plan.totalPaid?.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Remaining</p>
                      <p className="text-sm font-bold text-rose-400">₹{plan.remainingBalance?.toLocaleString()}</p>
                    </div>
                  </div>
                  {/* Progress Bar */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-slate-700 rounded-full h-2">
                      <motion.div
                        className="h-2 rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.8, delay: index * 0.1 }}
                      />
                    </div>
                    <span className="text-xs text-slate-400 whitespace-nowrap">{plan.paidInstallments}/{plan.installmentCount} paid</span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default Plans;
