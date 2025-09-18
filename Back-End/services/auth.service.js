// auth.service.js
import { getRefreshToken, getUserById, revokeAllTokens, saveRefreshToken } from '../dao/auth.dao.js';

import { signAccessToken, generateRefreshToken, hashRefreshToken } from '../utils/jwtUtils.js';

export const rotateRefreshToken = async (currentRefreshToken, ip) => {
  const hashedToken = hashRefreshToken(currentRefreshToken);
  
  
  const refreshTokenDoc = await getRefreshToken(hashedToken);
  
  
  if (!refreshTokenDoc) {
    // Token doesn't exist in our database
    throw new Error('Invalid refresh token');
  }
  
  // Check if token was already revoked
  if (refreshTokenDoc.revoked) {
    console.log("TT")
    // This indicates a potential token reuse attack!
    await revokeAllTokens(refreshTokenDoc.user._id);
    throw new Error('Security alert: Token reuse detected');
  }
  
  // Check if token has expired
  if (refreshTokenDoc.expiresAt < new Date()) {
    throw new Error('Refresh token expired');
  }
  
  // Revoke the current token
  refreshTokenDoc.revoked = new Date();
  refreshTokenDoc.revokedByIp = ip;
  await refreshTokenDoc.save();
  
  // Generate new tokens
  const user = await getUserById(refreshTokenDoc.user);
  const newAccessToken = signAccessToken({ userId: user._id });
  const newRefreshToken = generateRefreshToken();
  
  // Save new refresh token
  const newTokenData = {
    token: hashRefreshToken(newRefreshToken),
    user: user._id,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    createdByIp: ip
  }
  
  await saveRefreshToken(newTokenData);
  
  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    user
  };
};

export const revokeUserRefreshTokens = async (userId) => {
  await revokeAllTokens(userId);
};

