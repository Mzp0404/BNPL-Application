import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { register as registerUser, clearError } from '../store/slices/authSlice';
import { AppDispatch, RootState } from '../store';
import { CreditCard, Eye, EyeOff, Mail, Lock, User, Phone, Calendar, MapPin, ArrowRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  phone: string;
  dateOfBirth: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
}

const Register: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading, error, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    defaultValues: {
      address: { country: 'India' }
    }
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const onSubmit = (data: RegisterFormData) => {
    dispatch(registerUser(data))
      .unwrap()
      .then(() => {
        toast.success('Account created successfully!');
        navigate('/dashboard');
      })
      .catch((error: string) => {
        toast.error(error || 'Registration failed');
      });
  };

  const inputClass = "w-full pl-10 pr-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all";
  const inputClassNoIcon = "w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all";

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-8 relative overflow-hidden">
      {/* Animated background blobs */}
      <motion.div 
        className="absolute top-10 right-10 w-80 h-80 bg-violet-500/10 rounded-full blur-3xl"
        animate={{ x: [0, -30, 0], y: [0, 20, 0], scale: [1, 1.15, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div 
        className="absolute bottom-10 left-10 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl"
        animate={{ x: [0, 20, 0], y: [0, -20, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div 
        className="max-w-2xl w-full space-y-8 relative z-10"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Header */}
        <motion.div className="text-center" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <motion.div 
            className="flex justify-center"
            animate={{ rotateY: [0, 360] }}
            transition={{ duration: 2, delay: 0.5 }}
          >
            <div className="p-3 rounded-2xl bg-gradient-to-r from-violet-500 to-purple-500 shadow-lg shadow-violet-500/30">
              <CreditCard className="h-10 w-10 text-white" />
            </div>
          </motion.div>
          <h2 className="mt-6 text-3xl font-bold text-white">Create Your Account</h2>
          <p className="mt-2 text-sm text-slate-400">
            Join <span className="text-cyan-400 font-semibold">BNPL Pro</span> and start shopping with flexible payments
          </p>
        </motion.div>

        {/* Registration Form */}
        <motion.div 
          className="rounded-2xl bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-8 shadow-2xl"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Name */}
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                  </div>
                  <input {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Min 2 chars' } })} type="text" className={inputClass} placeholder="Enter your full name" />
                </div>
                {errors.name && <p className="mt-1 text-sm text-rose-400">{errors.name.message}</p>}
              </motion.div>

              {/* Email */}
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}>
                <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                  </div>
                  <input {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' } })} type="email" className={inputClass} placeholder="Enter your email" />
                </div>
                {errors.email && <p className="mt-1 text-sm text-rose-400">{errors.email.message}</p>}
              </motion.div>

              {/* Phone */}
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
                <label className="block text-sm font-medium text-slate-300 mb-2">Phone Number</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-5 w-5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                  </div>
                  <input {...register('phone', { required: 'Phone is required', pattern: { value: /^[6-9]\d{9}$/, message: 'Valid 10-digit number' } })} type="tel" className={inputClass} placeholder="Enter phone number" />
                </div>
                {errors.phone && <p className="mt-1 text-sm text-rose-400">{errors.phone.message}</p>}
              </motion.div>

              {/* Date of Birth */}
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.45 }}>
                <label className="block text-sm font-medium text-slate-300 mb-2">Date of Birth</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar className="h-5 w-5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                  </div>
                  <input {...register('dateOfBirth', { required: 'Date of birth is required' })} type="date" className={inputClass} max={new Date().toISOString().split('T')[0]} />
                </div>
                {errors.dateOfBirth && <p className="mt-1 text-sm text-rose-400">{errors.dateOfBirth.message}</p>}
              </motion.div>

              {/* Password */}
              <motion.div className="md:col-span-2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                  </div>
                  <input {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })} type={showPassword ? 'text' : 'password'} className="w-full pl-10 pr-12 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all" placeholder="Create a password" />
                  <button type="button" className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-sm text-rose-400">{errors.password.message}</p>}
              </motion.div>
            </div>

            {/* Address Section */}
            <motion.div className="space-y-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
              <h3 className="text-lg font-medium text-white flex items-center gap-2">
                <MapPin className="h-5 w-5 text-cyan-400" />
                Address Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <input {...register('address.street', { required: 'Street is required' })} type="text" className={inputClassNoIcon} placeholder="Street Address" />
                  {errors.address?.street && <p className="mt-1 text-sm text-rose-400">{errors.address.street.message}</p>}
                </div>
                <div>
                  <input {...register('address.city', { required: 'City is required' })} type="text" className={inputClassNoIcon} placeholder="City" />
                  {errors.address?.city && <p className="mt-1 text-sm text-rose-400">{errors.address.city.message}</p>}
                </div>
                <div>
                  <input {...register('address.state', { required: 'State is required' })} type="text" className={inputClassNoIcon} placeholder="State" />
                  {errors.address?.state && <p className="mt-1 text-sm text-rose-400">{errors.address.state.message}</p>}
                </div>
                <div>
                  <input {...register('address.zipCode', { required: 'ZIP is required' })} type="text" className={inputClassNoIcon} placeholder="ZIP Code" />
                  {errors.address?.zipCode && <p className="mt-1 text-sm text-rose-400">{errors.address.zipCode.message}</p>}
                </div>
                <div>
                  <input {...register('address.country')} type="text" className={inputClassNoIcon} placeholder="Country" />
                </div>
              </div>
            </motion.div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-6 bg-gradient-to-r from-violet-500 to-purple-500 text-white font-semibold rounded-xl shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              whileHover={{ scale: isLoading ? 1 : 1.02 }}
              whileTap={{ scale: isLoading ? 1 : 0.98 }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="h-5 w-5" />
                </>
              )}
            </motion.button>
          </form>

          <motion.div className="mt-6 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
            <p className="text-sm text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-cyan-400 hover:text-cyan-300 transition-colors">
                Sign in here →
              </Link>
            </p>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Register;
