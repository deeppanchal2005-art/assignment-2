import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User';
import { DealerProfile } from '../models/DealerProfile';
import { env } from '../config/env';
import { UserResponse } from '../types';
import { UnauthorizedError, ConflictError, NotFoundError, ValidationError } from '../utils/errors';
import { generateSecureCode, hashToken, generateResetToken } from '../utils/crypto';

const generateToken = (user: IUser): string => {
  return jwt.sign(
    { id: user._id.toString(), role: user.role, email: user.email },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as any }
  );
};

const formatUser = async (user: IUser): Promise<UserResponse> => {
  const result: UserResponse = {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    createdAt: user.createdAt.toISOString(),
  };

  if (user.role === 'CUSTOMER') {
    result.pointsBalance = user.pointsBalance;
  }

  if (user.role === 'DEALER') {
    const dealerProfile = await DealerProfile.findOne({ userId: user._id });
    if (dealerProfile) {
      result.dealerBusinessName = dealerProfile.businessName;
      result.dealerCode = dealerProfile.dealerCode;
    }
  }

  return result;
};

export const authService = {
  async register(data: {
    name: string;
    email: string;
    password: string;
    role: 'CUSTOMER' | 'DEALER';
    phone?: string;
    dealerCode?: string;
  }) {
    // Never allow ADMIN registration
    if ((data.role as string) === 'ADMIN') {
      throw new ValidationError('Cannot register as admin');
    }

    const existingUser = await User.findOne({ email: data.email.toLowerCase() });
    if (existingUser) {
      throw new ConflictError('Email already registered');
    }

    const user = new User({
      name: data.name,
      email: data.email,
      passwordHash: data.password,
      phone: data.phone,
      role: data.role,
      pointsBalance: data.role === 'CUSTOMER' ? 0 : undefined,
    });

    await user.save();

    // Create dealer profile if registering as dealer
    if (data.role === 'DEALER') {
      const dealerCode = data.dealerCode || `DLR-${generateSecureCode(6)}`;
      await DealerProfile.create({
        userId: user._id,
        businessName: data.name + ' Business',
        dealerCode: dealerCode.toUpperCase(),
        contactNumber: data.phone,
        status: 'PENDING',
      });
    }

    const token = generateToken(user);
    const formattedUser = await formatUser(user);

    return { user: formattedUser, token };
  },

  async login(email: string, password: string) {
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (user.status === 'SUSPENDED') {
      throw new UnauthorizedError('Account has been suspended');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = generateToken(user);
    const formattedUser = await formatUser(user);

    return { user: formattedUser, token };
  },

  async getCurrentUser(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return formatUser(user);
  },

  async forgotPassword(email: string) {
    const user = await User.findOne({ email: email.toLowerCase() });
    // Always return success to prevent email enumeration
    if (!user) {
      return { message: 'If that email exists, a reset link has been sent.' };
    }

    const resetToken = generateResetToken();
    const hashedToken = hashToken(resetToken);

    await User.findByIdAndUpdate(user._id, {
      resetPasswordToken: hashedToken,
      resetPasswordExpires: new Date(Date.now() + 3600000), // 1 hour
    });

    // In production, send email with resetToken
    return { message: 'If that email exists, a reset link has been sent.' };
  },

  async resetPassword(token: string, newPassword: string) {
    const hashedToken = hashToken(token);

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+resetPasswordToken +resetPasswordExpires');

    if (!user) {
      throw new ValidationError('Invalid or expired reset token');
    }

    user.passwordHash = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return { message: 'Password has been successfully updated.' };
  },
};
