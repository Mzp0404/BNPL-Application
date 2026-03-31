import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { AppDispatch, RootState } from '../store';
import { getUserPlans } from '../store/slices/bnplSlice';
import { motion } from 'framer-motion';
import { 
  CreditCard, 
  TrendingUp, 
  Calendar, 
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle,
  Plus,
  Sparkles,
  Shield,
  Zap,
  BarChart3
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
};

const cardHover = {
  scale: 1.02,
  transition: { duration: 0.2 }
};

const Dashboard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { plans, isLoading } = useSelector((state: RootState) => state.bnpl);

  useEffect(() => {
    dispatch(getUserPlans());
  }, [dispatch]);

  const activePlans = Array.isArray(plans) ? plans.filter(plan => plan.status === 'active').length : 0;
  const completedPlans = Array.isArray(plans) ? plans.filter(plan => plan.status === 'completed').length : 0;
  const totalCreditUsed = user?.currentCreditUsed || 0;
  const creditLimit = user?.maxCreditLimit || 50000;
  const creditAvailable = creditLimit - totalCreditUsed;
  const creditUsagePercent = creditLimit > 0 ? Math.round((totalCreditUsed / creditLimit) * 100) : 0;

  const creditData = [
    { name: 'Used', value: totalCreditUsed || 1, color: '#f43f5e' },
    { name: 'Available', value: creditAvailable || 49999, color: '#10b981' }
  ];

  const statsCards = [
    {
      title: 'Credit Limit',
      value: `₹${creditLimit.toLocaleString()}`,
      icon: CreditCard,
      color: 'from-blue-500 to-cyan-400',
      iconBg: 'bg-blue-500/20',
      iconColor: 'text-blue-400'
    },
    {
      title: 'Credit Used',
      value: `₹${totalCreditUsed.toLocaleString()}`,
      icon: ArrowUpRight,
      color: 'from-rose-500 to-pink-400',
      iconBg: 'bg-rose-500/20',
      iconColor: 'text-rose-400'
    },
    {
      title: 'Active Plans',
      value: activePlans.toString(),
      icon: TrendingUp,
      color: 'from-violet-500 to-purple-400',
      iconBg: 'bg-violet-500/20',
      iconColor: 'text-violet-400'
    },
    {
      title: 'Credit Score',
      value: (user?.creditScore || 750).toString(),
      icon: Shield,
      color: 'from-emerald-500 to-green-400',
      iconBg: 'bg-emerald-500/20',
      iconColor: 'text-emerald-400'
    }
  ];

  return (
    <motion.div 
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      variants={container}
      initial="hidden"
      animate="show"
    >
      {/* Header */}
      <motion.div variants={item} className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <motion.h1 
              className="text-3xl md:text-4xl font-bold text-white mb-2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              Welcome back, <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">{user?.name || 'User'}</span>! ✨
            </motion.h1>
            <motion.p 
              className="text-slate-400 text-lg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              Here's an overview of your BNPL account
            </motion.p>
          </div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link to="/create-plan" className="hidden md:flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-shadow">
              <Plus className="h-5 w-5" />
              New Plan
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statsCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            className="relative overflow-hidden rounded-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-6"
            whileHover={cardHover}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 + 0.2 }}
          >
            {/* Gradient glow */}
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-5`} />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-slate-400 font-medium">{stat.title}</p>
                <div className={`p-2 rounded-lg ${stat.iconBg}`}>
                  <stat.icon className={`h-5 w-5 ${stat.iconColor}`} />
                </div>
              </div>
              <motion.p 
                className="text-2xl md:text-3xl font-bold text-white"
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1 + 0.4, type: 'spring' }}
              >
                {stat.value}
              </motion.p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Credit Usage + Score Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Credit Usage Ring */}
        <motion.div 
          variants={item}
          className="rounded-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-cyan-400" />
            Credit Usage
          </h3>
          <div className="flex items-center justify-center">
            <div className="relative">
              <ResponsiveContainer width={220} height={220}>
                <PieChart>
                  <Pie
                    data={creditData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {creditData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => `₹${value.toLocaleString()}`}
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      border: '1px solid #334155',
                      borderRadius: '12px',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.4)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Center text */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <motion.p 
                    className="text-3xl font-bold text-white"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                  >
                    {creditUsagePercent}%
                  </motion.p>
                  <p className="text-xs text-slate-400">used</p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-center gap-8 mt-4">
            {creditData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-sm text-slate-400">
                  {item.name}: ₹{item.value.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Credit Score Gauge */}
        <motion.div 
          variants={item}
          className="rounded-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Shield className="h-5 w-5 text-emerald-400" />
            Credit Health
          </h3>
          <div className="flex flex-col items-center justify-center py-4">
            <div className="relative w-48 h-48">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#334155" strokeWidth="8" />
                <motion.circle 
                  cx="50" cy="50" r="40" fill="none" 
                  stroke="url(#scoreGradient)" 
                  strokeWidth="8" 
                  strokeLinecap="round"
                  strokeDasharray={`${((user?.creditScore || 750) - 300) / 600 * 251.2} 251.2`}
                  initial={{ strokeDasharray: '0 251.2' }}
                  animate={{ strokeDasharray: `${((user?.creditScore || 750) - 300) / 600 * 251.2} 251.2` }}
                  transition={{ duration: 1.5, delay: 0.5, ease: 'easeOut' }}
                />
                <defs>
                  <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <motion.p 
                    className="text-4xl font-bold text-white"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1, type: 'spring' }}
                  >
                    {user?.creditScore || 750}
                  </motion.p>
                  <p className="text-xs text-slate-400">out of 900</p>
                </div>
              </div>
            </div>
            <motion.div 
              className="mt-4 px-4 py-2 rounded-full bg-emerald-500/20 border border-emerald-500/30"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
            >
              <span className="text-emerald-400 text-sm font-medium flex items-center gap-1">
                <Sparkles className="h-4 w-4" /> Excellent Score
              </span>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div variants={item} className="mb-8">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Zap className="h-5 w-5 text-yellow-400" />
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { to: '/create-plan', label: 'Create New Plan', desc: 'Start a new installment plan', icon: Plus, gradient: 'from-cyan-500 to-blue-500' },
            { to: '/plans', label: 'View My Plans', desc: 'Manage your active plans', icon: CreditCard, gradient: 'from-violet-500 to-purple-500' },
            { to: '/profile', label: 'Profile Settings', desc: 'Update your account info', icon: Shield, gradient: 'from-emerald-500 to-green-500' },
          ].map((action, index) => (
            <motion.div
              key={action.to}
              whileHover={{ scale: 1.03, y: -4 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + index * 0.1 }}
            >
              <Link
                to={action.to}
                className="block p-5 rounded-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 hover:border-slate-600/50 transition-all group"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${action.gradient} flex items-center justify-center mb-3 group-hover:shadow-lg transition-shadow`}>
                  <action.icon className="h-5 w-5 text-white" />
                </div>
                <p className="font-semibold text-white">{action.label}</p>
                <p className="text-sm text-slate-400 mt-1">{action.desc}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Recent Plans */}
      <motion.div 
        variants={item}
        className="rounded-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Calendar className="h-5 w-5 text-cyan-400" />
            Recent Plans
          </h3>
          <Link 
            to="/plans"
            className="text-cyan-400 hover:text-cyan-300 text-sm font-medium transition-colors"
          >
            View All →
          </Link>
        </div>
        
        {!Array.isArray(plans) || plans.length === 0 ? (
          <motion.div 
            className="text-center py-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <motion.div
              animate={{ 
                y: [0, -8, 0],
              }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <CreditCard className="h-16 w-16 text-slate-600 mx-auto mb-4" />
            </motion.div>
            <p className="text-slate-400 text-lg mb-2">No BNPL plans yet</p>
            <p className="text-slate-500 text-sm mb-6">Create your first installment plan to get started</p>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link to="/create-plan" className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-shadow">
                <Plus className="h-5 w-5" />
                Create Your First Plan
              </Link>
            </motion.div>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {plans.slice(0, 5).map((plan, index) => (
              <motion.div 
                key={plan.id} 
                className="flex items-center justify-between p-4 rounded-xl bg-slate-900/50 hover:bg-slate-900/80 transition-all border border-transparent hover:border-slate-700/50"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ x: 4 }}
              >
                <div className="flex-1">
                  <p className="font-medium text-white">{plan.productName}</p>
                  <p className="text-sm text-slate-400">
                    {plan.merchantName} • {plan.installmentCount} installments
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-white">
                    ₹{plan.installmentAmount?.toLocaleString()}/mo
                  </p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    plan.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 
                    plan.status === 'completed' ? 'bg-blue-500/20 text-blue-400' : 
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {plan.status}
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

export default Dashboard;
