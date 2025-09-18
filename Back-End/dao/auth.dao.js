import User from "../models/User.model.js";
import RefreshToken from "../models/RefreshToken.model.js";

export const getUserByMail = async (email) => {
    return await User.findOne({ email });
}

export const getUserById = async(id) => {
    return await User.findById(id);
}

export const createUser = async (userData) => {
    const newUser = new User(userData);
    const savedUser = await newUser.save();
    return savedUser;
}

export const revokeAllTokens = async (userId) => {
    // Revoke all refresh tokens for a user
    await RefreshToken.updateMany(
      { user: userId },
      { 
        revoked: new Date(),
        revokedByIp: 'system'
      }
    );
  }

export const saveRefreshToken = async (tokenData) => {
    const newToken = new RefreshToken(tokenData);
    const savedToken = await newToken.save();
    return savedToken;
}

export const getRefreshToken = async (hashedToken) => {
    return await RefreshToken.findOne({ token: hashedToken }).populate('user');
}