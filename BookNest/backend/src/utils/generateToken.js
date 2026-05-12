// ============================================================
//  utils/generateToken.js  Sign a JWT for a user
// ============================================================
import jwt from 'jsonwebtoken';

/**
 * @param {string} id   MongoDB user _id
 * @returns {string}    signed JWT
 */
export function generateToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '30d',
  });
}
