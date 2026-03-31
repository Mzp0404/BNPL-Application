import express from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();

// All user routes will require authentication
router.use(authenticate);

// Get user dashboard data
router.get('/dashboard', async (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  try {
    // This will be implemented with actual business logic
    res.json({
      success: true,
      data: {
        message: 'Dashboard endpoint - to be implemented',
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
