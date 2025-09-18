// auth.controller.js
import { rotateRefreshToken, revokeUserRefreshTokens } from '../services/auth.service.js';
import { signAccessToken, generateRefreshToken, hashRefreshToken } from '../utils/jwtUtils.js';

import catchAsync from '../utils/catchWrapper.js';
import { AuthenticationError, ValidationError } from '../utils/AppError.js';
import { createUser, getUserById, getUserByMail, saveRefreshToken } from '../dao/auth.dao.js';
import RefreshTokenModel from '../models/RefreshToken.model.js';

export const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  
  // Validate input
  if (!email || !password) {
    throw new ValidationError('Email and password are required');
  }
  
  // Find user and validate password
  const user = await getUserByMail(email);
  if (!user || !(await user.comparePassword(password))) {
    throw new AuthenticationError('Invalid credentials');
  }
  
  // Generate tokens
  const accessToken = signAccessToken({ id: user._id });
  const refreshToken = generateRefreshToken();
  
  // Save refresh token to database
  const tokenData = {
    token: hashRefreshToken(refreshToken),
    user: user._id,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    createdByIp: req.ip
  };
  const refreshTokenDoc = await saveRefreshToken(tokenData);
  
  // Set refresh token as HTTP-only cookie
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
  
  res.status(200).json({
    success: true,
    accessToken,
    user: {
      id: user._id,
      email: user.email,
      name: user.username
    }
  });
});

export const refresh = catchAsync(async (req, res) => {
  console.log("Refresh token called");
  const refreshToken = req.cookies.refreshToken;
  
  if (!refreshToken) {
    console.log("no refresh token");
    throw new AuthenticationError('Refresh token required');
  }
  console.log("rec")
  const ip = req.ip;
  const data = await rotateRefreshToken(refreshToken, ip);
  console.log("TP")
  
  // Set new refresh token as HTTP-only cookie
  res.cookie('refreshToken', data.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
  
  res.status(200).json({
    success: true,
    accessToken: data.accessToken,
    user: data.user
  });
});

export const logout = catchAsync(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  
  if (refreshToken) {
    // Revoke the refresh token
    const hashedToken = hashRefreshToken(refreshToken);
    await RefreshTokenModel .findOneAndUpdate(
      { token: hashedToken },
      { 
        revoked: new Date(),
        revokedByIp: req.ip
      }
    );
  }
  
  // Clear the cookie
  res.clearCookie('refreshToken');
  console.log("cookie cleared");
  
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
});

export const registerUser = catchAsync(async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        throw new ValidationError('Username, email and password are required');
    }

    const userExists = await getUserByMail(email);
    if (userExists) {
        throw new ValidationError('Email already in use');
    }

    const newUser = await createUser({ username, email, password });

    res.status(201).json({
        success: true,
        message: 'User registered successfully',
        user: {
            id: newUser._id,
            username: newUser.username,
            email: newUser.email
        }
    });
})

export const get_current_user = catchAsync(async (req, res) => {
    if(req.user){
        const user = await getUserById(req.user.userId);
        return res.status(200).json({
            success: true,
            data: {
              username : user.username,
              email : user.email
            }
        })
    }
    return res.status(200).json({
        success: false,
        data: null
    })
})