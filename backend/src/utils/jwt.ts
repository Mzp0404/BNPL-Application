import jwt, { SignOptions } from 'jsonwebtoken';
import { Types } from 'mongoose';

export interface JWTPayload {
  userId: Types.ObjectId;
}

export const generateToken = (userId: Types.ObjectId): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined');
  }
  
  return jwt.sign(
    { userId },
    secret,
    { expiresIn: process.env.JWT_EXPIRE || '7d' } as any
  );
};

export const verifyToken = (token: string): JWTPayload => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined');
  }
  
  return jwt.verify(token, secret as string) as JWTPayload;
};
