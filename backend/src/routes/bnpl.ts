import express from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { BnplPlan } from '../models/BnplPlan';
import { Installment } from '../models/Installment';
import { User } from '../models/User';
import { createError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';
import { Types } from 'mongoose';

const router = express.Router();
router.use(authenticate);

// Create new BNPL plan with auto-generated installments
router.post('/create', async (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  try {
    const { merchantName, productName, productDescription, totalAmount, downPayment, installmentCount, installmentFrequency } = req.body;
    const userId = req.user!._id;

    // Validate
    if (!merchantName || !productName || !totalAmount || !installmentCount) {
      throw createError('Missing required fields', 400);
    }

    const dp = downPayment || 0;
    const financedAmount = totalAmount - dp;
    const processingFee = Math.round(financedAmount * 0.02); // 2% processing fee
    const interestRate = 0; // 0% for BNPL
    const installmentAmount = Math.ceil(financedAmount / installmentCount);

    // Check credit limit
    const user = await User.findById(userId);
    if (!user) throw createError('User not found', 404);
    
    const availableCredit = user.maxCreditLimit - user.currentCreditUsed;
    if (financedAmount > availableCredit) {
      throw createError(`Insufficient credit. Available: ₹${availableCredit}`, 400);
    }

    // Calculate dates
    const now = new Date();
    const firstDate = new Date(now);
    firstDate.setMonth(firstDate.getMonth() + 1);
    const lastDate = new Date(firstDate);
    lastDate.setMonth(lastDate.getMonth() + installmentCount - 1);

    // Create plan
    const plan = new BnplPlan({
      user: userId,
      merchantName,
      productName,
      productDescription: productDescription || '',
      totalAmount,
      downPayment: dp,
      financedAmount,
      installmentAmount,
      installmentCount,
      installmentFrequency: installmentFrequency || 'monthly',
      processingFee,
      interestRate,
      status: 'active',
      firstInstallmentDate: firstDate,
      lastInstallmentDate: lastDate,
      nextInstallmentDate: firstDate,
      paidInstallments: 0,
      missedInstallments: 0,
      totalPaid: dp,
      remainingBalance: financedAmount,
    });
    await plan.save();

    // Auto-generate installments
    const installments = [];
    for (let i = 1; i <= installmentCount; i++) {
      const dueDate = new Date(firstDate);
      dueDate.setMonth(dueDate.getMonth() + (i - 1));
      
      const inst = new Installment({
        bnplPlan: plan._id,
        user: userId,
        installmentNumber: i,
        dueDate,
        amount: installmentAmount,
        lateFee: 0,
        status: 'pending',
        paidAmount: 0,
        remainingAmount: installmentAmount,
      });
      installments.push(inst);
    }
    await Installment.insertMany(installments);

    // Update user credit used
    user.currentCreditUsed += financedAmount;
    await user.save();

    logger.info(`New BNPL plan created: ${plan._id} by user ${userId}`);

    res.status(201).json({
      success: true,
      data: {
        plan: {
          id: plan._id,
          ...plan.toObject(),
        },
        installments: installments.map(inst => ({
          id: inst._id,
          ...inst.toObject(),
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get user's BNPL plans
router.get('/plans', async (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  try {
    const plans = await BnplPlan.find({ user: req.user!._id }).sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: plans.map(p => ({
        id: p._id,
        user: p.user,
        merchantName: p.merchantName,
        productName: p.productName,
        productDescription: p.productDescription,
        totalAmount: p.totalAmount,
        downPayment: p.downPayment,
        financedAmount: p.financedAmount,
        installmentAmount: p.installmentAmount,
        installmentCount: p.installmentCount,
        installmentFrequency: p.installmentFrequency,
        processingFee: p.processingFee,
        interestRate: p.interestRate,
        status: p.status,
        firstInstallmentDate: p.firstInstallmentDate,
        lastInstallmentDate: p.lastInstallmentDate,
        nextInstallmentDate: p.nextInstallmentDate,
        paidInstallments: p.paidInstallments,
        missedInstallments: p.missedInstallments,
        totalPaid: p.totalPaid,
        remainingBalance: p.remainingBalance,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      })),
    });
  } catch (error) {
    next(error);
  }
});

// Get plan by ID
router.get('/plans/:id', async (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  try {
    const plan = await BnplPlan.findOne({ _id: req.params.id, user: req.user!._id });
    if (!plan) throw createError('Plan not found', 404);

    const installments = await Installment.find({ bnplPlan: plan._id }).sort({ installmentNumber: 1 });

    res.json({
      success: true,
      data: {
        plan: { id: plan._id, ...plan.toObject() },
        installments: installments.map(i => ({ id: i._id, ...i.toObject() })),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get plan installments
router.get('/plans/:id/installments', async (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  try {
    const installments = await Installment.find({ bnplPlan: req.params.id, user: req.user!._id }).sort({ installmentNumber: 1 });
    
    res.json({
      success: true,
      data: installments.map(i => ({ id: i._id, ...i.toObject() })),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
