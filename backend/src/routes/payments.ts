import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { authenticate, AuthRequest } from '../middleware/auth';
import { Installment } from '../models/Installment';
import { BnplPlan } from '../models/BnplPlan';
import { User } from '../models/User';
import { createError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

const router = express.Router();

// Initialize Razorpay only if credentials are available
let razorpay: Razorpay | null = null;
const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

logger.info(`Razorpay Key ID: ${keyId ? 'Found' : 'Not found'}`);
logger.info(`Razorpay Key Secret: ${keySecret ? 'Found' : 'Not found'}`);

if (keyId && keySecret) {
  try {
    razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
    logger.info('Razorpay initialized successfully');
  } catch (error) {
    logger.warn('Razorpay initialization failed:', error);
  }
} else {
  logger.warn('Razorpay credentials not configured. Payment functionality will be limited.');
}

// Create Razorpay order for an installment
router.post('/create-order', authenticate, async (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  try {
    const { installmentId } = req.body;
    if (!installmentId) throw createError('installmentId is required', 400);

    const installment = await Installment.findOne({ _id: installmentId, user: req.user!._id });
    if (!installment) throw createError('Installment not found', 404);
    if (installment.status === 'paid') throw createError('Already paid', 400);

    // Mock payment for development when Razorpay is not configured
    if (!razorpay) {
      logger.info('Creating mock payment order for development');
      return res.json({
        success: true,
        data: {
          id: `mock_order_${Date.now()}`,
          amount: installment.amount * 100, // Convert to paise
          currency: 'INR',
          receipt: `receipt_${installment._id}`,
          notes: {
            installmentId: installment._id.toString(),
            userId: req.user!._id.toString(),
          },
          mock: true, // Flag to indicate this is a mock order
        },
      });
    }

    // Real Razorpay order creation
    const order = await razorpay.orders.create({
      amount: installment.amount * 100, // Convert to paise
      currency: 'INR',
      receipt: `receipt_${installment._id}`,
      notes: {
        installmentId: installment._id.toString(),
        userId: req.user!._id.toString(),
      },
    });

    installment.razorpayOrderId = order.id;
    await installment.save();

    logger.info(`Razorpay order created: ${order.id} for installment ${installmentId}`);

    res.json({
      success: true,
      data: {
        orderId: order.id,
        amount: installment.amount * 100,
        currency: 'INR',
        installmentId: installment._id,
        keyId: process.env.RAZORPAY_KEY_ID,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Verify payment after Razorpay checkout
router.post('/verify', authenticate, async (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, installmentId, mock } = req.body;

    // Mock payment verification for development
    if (mock || !razorpay) {
      logger.info('Processing mock payment verification');
      
      const installment = await Installment.findOne({ _id: installmentId, user: req.user!._id });
      if (!installment) throw createError('Installment not found', 404);

      installment.status = 'paid';
      installment.paidDate = new Date();
      installment.paidAmount = installment.amount;
      installment.remainingAmount = 0;
      installment.razorpayPaymentId = `mock_payment_${Date.now()}`;
      installment.razorpaySignature = 'mock_signature';
      await installment.save();

      // Update plan
      const plan = await BnplPlan.findById(installment.bnplPlan);
      if (plan) {
        plan.paidInstallments += 1;
        plan.totalPaid += installment.amount;
        plan.remainingBalance -= installment.amount;

        // Find next pending installment
        const nextInstallment = await Installment.findOne({
          bnplPlan: plan._id,
          status: 'pending',
        }).sort({ installmentNumber: 1 });

        plan.nextInstallmentDate = nextInstallment?.dueDate;

        if (plan.paidInstallments >= plan.installmentCount) {
          plan.status = 'completed';
        }
        await plan.save();

        logger.info(`Mock payment verified for installment: ${installment._id}`);
        return res.json({
          success: true,
          data: {
            message: 'Payment verified successfully',
            installment: installment,
            plan: plan,
          },
        });
      }
    }

    // Real Razorpay verification
    const body = razorpayOrderId + '|' + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      throw createError('Payment verification failed - invalid signature', 400);
    }

    // Update installment
    const installment = await Installment.findOne({ _id: installmentId, user: req.user!._id });
    if (!installment) throw createError('Installment not found', 404);

    installment.status = 'paid';
    installment.paidDate = new Date();
    installment.paidAmount = installment.amount;
    installment.remainingAmount = 0;
    installment.razorpayPaymentId = razorpayPaymentId;
    installment.razorpaySignature = razorpaySignature;
    await installment.save();

    // Update plan
    const plan = await BnplPlan.findById(installment.bnplPlan);
    if (plan) {
      plan.paidInstallments += 1;
      plan.totalPaid += installment.amount;
      plan.remainingBalance -= installment.amount;

      // Find next pending installment
      const nextInstallment = await Installment.findOne({
        bnplPlan: plan._id,
        status: 'pending',
      }).sort({ installmentNumber: 1 });

      plan.nextInstallmentDate = nextInstallment?.dueDate;

      if (plan.paidInstallments >= plan.installmentCount) {
        plan.status = 'completed';
      }
      await plan.save();

      // Update user credit
      const user = await User.findById(req.user!._id);
      if (user) {
        user.currentCreditUsed = Math.max(0, user.currentCreditUsed - installment.amount);
        // Boost credit score for on-time payment
        user.creditScore = Math.min(900, user.creditScore + 2);
        await user.save();
      }
    }

    logger.info(`Payment verified: ${razorpayPaymentId} for installment ${installmentId}`);

    res.json({
      success: true,
      data: {
        message: 'Payment successful',
        installment: { id: installment._id, ...installment.toObject() },
      },
    });
  } catch (error) {
    next(error);
  }
});

// Simulate payment (for demo/presentation without Razorpay)
router.post('/simulate-pay', authenticate, async (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  try {
    const { installmentId } = req.body;
    if (!installmentId) throw createError('installmentId is required', 400);

    const installment = await Installment.findOne({ _id: installmentId, user: req.user!._id });
    if (!installment) throw createError('Installment not found', 404);
    if (installment.status === 'paid') throw createError('Already paid', 400);

    // Mark as paid
    installment.status = 'paid';
    installment.paidDate = new Date();
    installment.paidAmount = installment.amount;
    installment.remainingAmount = 0;
    installment.razorpayPaymentId = `sim_${Date.now()}`;
    await installment.save();

    // Update plan
    const plan = await BnplPlan.findById(installment.bnplPlan);
    if (plan) {
      plan.paidInstallments += 1;
      plan.totalPaid += installment.amount;
      plan.remainingBalance -= installment.amount;

      const nextInstallment = await Installment.findOne({
        bnplPlan: plan._id,
        status: 'pending',
      }).sort({ installmentNumber: 1 });

      plan.nextInstallmentDate = nextInstallment?.dueDate;

      if (plan.paidInstallments >= plan.installmentCount) {
        plan.status = 'completed';
      }
      await plan.save();

      // Update user credit
      const user = await User.findById(req.user!._id);
      if (user) {
        user.currentCreditUsed = Math.max(0, user.currentCreditUsed - installment.amount);
        user.creditScore = Math.min(900, user.creditScore + 2);
        await user.save();
      }
    }

    logger.info(`Simulated payment for installment ${installmentId}`);

    res.json({
      success: true,
      data: {
        message: 'Payment simulated successfully',
        installment: { id: installment._id, ...installment.toObject() },
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get payment history
router.get('/history', authenticate, async (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  try {
    const payments = await Installment.find({ 
      user: req.user!._id, 
      status: 'paid' 
    }).populate('bnplPlan', 'productName merchantName').sort({ paidDate: -1 });

    res.json({
      success: true,
      data: payments.map(p => ({ id: p._id, ...p.toObject() })),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
