import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { getCurrentUser } from '../store/slices/authSlice';
import { getUserPlans } from '../store/slices/bnplSlice';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Shield, CreditCard, Calendar, TrendingUp, Sparkles, AlertCircle } from 'lucide-react';

const Profile: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user, error, isLoading } = useSelector((state: RootState) => state.auth);
  const { plans } = useSelector((state: RootState) => state.bnpl);

  useEffect(() => {
    dispatch(getCurrentUser());
    dispatch(getUserPlans());
  }, [dispatch]);

  const planList = Array.isArray(plans) ? plans : [];
  const totalBorrowed = planList.reduce((sum, p) => sum + (p.financedAmount || 0), 0);
  const totalPaid = planList.reduce((sum, p) => sum + (p.totalPaid || 0), 0);
  const activePlans = planList.filter(p => p.status === 'active').length;
  const completedPlans = planList.filter(p => p.status === 'completed').length;
  const creditUsagePercent = user?.maxCreditLimit ? Math.round(((user?.currentCreditUsed || 0) / user.maxCreditLimit) * 100) : 0;

  const scoreColor = (user?.creditScore || 750) >= 750 ? 'text-emerald-400' : (user?.creditScore || 750) >= 650 ? 'text-yellow-400' : 'text-rose-400';
  const scoreLabel = (user?.creditScore || 750) >= 750 ? 'Excellent' : (user?.creditScore || 750) >= 650 ? 'Good' : 'Needs Improvement';

  // Show error or loading state
  if (error) {
    return (
      <motion.div
        className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="rounded-2xl bg-rose-900/20 border border-rose-500/50 p-6 flex items-center gap-4">
          <AlertCircle className="h-6 w-6 text-rose-400 flex-shrink-0" />
          <div>
            <h3 className="text-lg font-semibold text-rose-400 mb-1">Error Loading Profile</h3>
            <p className="text-rose-300">{error}</p>
            <p className="text-sm text-rose-200 mt-2">Please try logging in again.</p>
          </div>
        </div>
      </motion.div>
    );
  }

  if (isLoading || !user) {
    return (
      <motion.div
        className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="space-y-4">
          <div className="rounded-2xl bg-slate-800/50 h-64 animate-pulse"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-slate-800/50 h-96 animate-pulse"></div>
            <div className="lg:col-span-2 rounded-2xl bg-slate-800/50 h-96 animate-pulse"></div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <motion.h1
        className="text-3xl font-bold text-white mb-8"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        Profile & Credit Health
      </motion.h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Info */}
        <motion.div
          className="lg:col-span-1 rounded-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="text-center mb-6">
            <motion.div
              className="w-20 h-20 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 flex items-center justify-center mx-auto mb-4 text-3xl font-bold text-white"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.3 }}
            >
              {user?.name?.charAt(0)?.toUpperCase()}
            </motion.div>
            <h2 className="text-xl font-bold text-white">{user?.name}</h2>
            <span className={`inline-flex items-center gap-1 text-sm ${user?.kycStatus === 'verified' ? 'text-emerald-400' : 'text-yellow-400'}`}>
              <Shield className="h-4 w-4" /> KYC: {user?.kycStatus?.toUpperCase() || 'PENDING'}
            </span>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="h-4 w-4 text-slate-500" />
              <span className="text-slate-300">{user?.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="h-4 w-4 text-slate-500" />
              <span className="text-slate-300">{user?.phone}</span>
            </div>
            {user?.dateOfBirth && (
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-slate-500" />
                <span className="text-slate-300">{new Date(user.dateOfBirth).toLocaleDateString('en-IN')}</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Credit & Stats */}
        <motion.div
          className="lg:col-span-2 space-y-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {/* Credit Score Card */}
          <div className="rounded-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-yellow-400" /> Credit Score
            </h3>
            <div className="flex items-center gap-8">
              <div className="relative w-32 h-32">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="#334155" strokeWidth="8" />
                  <motion.circle
                    cx="50" cy="50" r="40" fill="none"
                    stroke="url(#profileScoreGradient)" strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={`${((user?.creditScore || 750) - 300) / 600 * 251.2} 251.2`}
                    initial={{ strokeDasharray: '0 251.2' }}
                    animate={{ strokeDasharray: `${((user?.creditScore || 750) - 300) / 600 * 251.2} 251.2` }}
                    transition={{ duration: 1.5, delay: 0.5 }}
                  />
                  <defs>
                    <linearGradient id="profileScoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className={`text-3xl font-bold ${scoreColor}`}>{user?.creditScore || 750}</span>
                </div>
              </div>
              <div className="flex-1">
                <p className={`text-lg font-semibold ${scoreColor}`}>{scoreLabel}</p>
                <p className="text-sm text-slate-400 mb-3">Range: 300 - 900</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Credit Limit</span>
                    <span className="text-white font-medium">₹{(user?.maxCreditLimit || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Credit Used</span>
                    <span className="text-rose-400 font-medium">₹{(user?.currentCreditUsed || 0).toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <motion.div
                      className={`h-2 rounded-full ${creditUsagePercent > 80 ? 'bg-rose-500' : 'bg-gradient-to-r from-cyan-500 to-blue-500'}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${creditUsagePercent}%` }}
                      transition={{ duration: 1 }}
                    />
                  </div>
                  <p className="text-xs text-slate-500">{creditUsagePercent}% utilized</p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Borrowed', value: `₹${totalBorrowed.toLocaleString()}`, color: 'text-cyan-400' },
              { label: 'Total Repaid', value: `₹${totalPaid.toLocaleString()}`, color: 'text-emerald-400' },
              { label: 'Active Plans', value: activePlans.toString(), color: 'text-violet-400' },
              { label: 'Completed', value: completedPlans.toString(), color: 'text-blue-400' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                className="rounded-xl bg-slate-800/50 border border-slate-700/50 p-4 text-center"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
              >
                <p className="text-xs text-slate-500 mb-1">{stat.label}</p>
                <p className={`text-lg font-bold ${stat.color}`}>{stat.value}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Profile;
