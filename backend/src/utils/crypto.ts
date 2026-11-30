import crypto from 'crypto';
import bcrypt from 'bcryptjs';

export const generateSecureCode = (length: number = 12): string => {
  return crypto.randomBytes(length).toString('hex').substring(0, length).toUpperCase();
};

export const generatePin = (length: number = 6): string => {
  let pin = '';
  for (let i = 0; i < length; i++) {
    pin += crypto.randomInt(0, 10).toString();
  }
  return pin;
};

export const hashPin = async (pin: string): Promise<string> => {
  return bcrypt.hash(pin, 10);
};

export const verifyPin = async (pin: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(pin, hash);
};

export const generateResetToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

export const hashToken = (token: string): string => {
  return crypto.createHash('sha256').update(token).digest('hex');
};
