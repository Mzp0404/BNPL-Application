import express from 'express';
import { body, validationResult } from 'express-validator';
import { User, IUser } from '../models/User';
import { createError } from '../middleware/errorHandler';
import { authenticate, AuthRequest } from '../middleware/auth';
import { generateToken } from '../utils/jwt';
import { logger } from '../utils/logger';
import { Types } from 'mongoose';

const router = express.Router();

// Register
router.post('/register', [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('phone').matches(/^[6-9]\d{9}$/).withMessage('Please provide a valid 10-digit phone number'),
  body('dateOfBirth').isISO8601().withMessage('Please provide a valid date of birth'),
  body('address.street').notEmpty().withMessage('Street address is required'),
  body('address.city').notEmpty().withMessage('City is required'),
  body('address.state').notEmpty().withMessage('State is required'),
  body('address.zipCode').notEmpty().withMessage('Zip code is required'),
  body('address.country').optional().isString().withMessage('Country must be a string'),
], async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation failed',
          details: errors.array(),
        },
      });
    }

    const { email, phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { phone }]
    });

    if (existingUser) {
      throw createError('User with this email or phone number already exists', 409);
    }

    // Create new user
    const user = new User(req.body);
    await user.save();

    // Generate JWT token
    const token = generateToken(user._id as Types.ObjectId);

    logger.info(`New user registered: ${user.email}`);

    return res.status(201).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          creditScore: user.creditScore,
          maxCreditLimit: user.maxCreditLimit,
          currentCreditUsed: user.currentCreditUsed,
          kycStatus: user.kycStatus,
          isVerified: user.isVerified,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Login
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
], async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation failed',
          details: errors.array(),
        },
      });
    }

    const { email, password } = req.body;

    // Find user with password
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw createError('Invalid email or password', 401);
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw createError('Invalid email or password', 401);
    }

    // Generate JWT token
    const token = generateToken(user._id as Types.ObjectId);

    logger.info(`User logged in: ${user.email}`);

    return res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          creditScore: user.creditScore,
          maxCreditLimit: user.maxCreditLimit,
          currentCreditUsed: user.currentCreditUsed,
          kycStatus: user.kycStatus,
          isVerified: user.isVerified,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get current user
router.get('/me', authenticate, async (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  try {
    if (!req.user) {
      throw createError('User not found', 404);
    }
    
    return res.json({
      success: true,
      data: {
        user: {
          id: req.user._id,
          name: req.user.name,
          email: req.user.email,
          phone: req.user.phone,
          dateOfBirth: req.user.dateOfBirth,
          address: req.user.address,
          creditScore: req.user.creditScore,
          maxCreditLimit: req.user.maxCreditLimit,
          currentCreditUsed: req.user.currentCreditUsed,
          kycStatus: req.user.kycStatus,
          isVerified: req.user.isVerified,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// Update profile
router.put('/profile', authenticate, [
  body('name').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('address.street').optional().notEmpty().withMessage('Street address cannot be empty'),
  body('address.city').optional().notEmpty().withMessage('City cannot be empty'),
  body('address.state').optional().notEmpty().withMessage('State cannot be empty'),
  body('address.zipCode').optional().notEmpty().withMessage('Zip code cannot be empty'),
], async (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation failed',
          details: errors.array(),
        },
      });
    }

    const { name, address } = req.body;
    const userId = req.user!._id;

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { name, address } },
      { new: true, runValidators: true }
    );

    if (!user) {
      throw createError('User not found', 404);
    }

    logger.info(`User profile updated: ${user.email}`);

    return res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          address: user.address,
          creditScore: user.creditScore,
          maxCreditLimit: user.maxCreditLimit,
          currentCreditUsed: user.currentCreditUsed,
          kycStatus: user.kycStatus,
          isVerified: user.isVerified,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
