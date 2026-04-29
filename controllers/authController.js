const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { JWT_SECRET } = require('../middleware/authMiddleware');

/**
 * Support legacy plain-text passwords while upgrading them to bcrypt.
 * This keeps older seed data working and repairs it after a successful login.
 */
const verifyAndUpgradePassword = async (plainPassword, storedPassword, userId) => {
  const looksHashed = typeof storedPassword === 'string' && storedPassword.startsWith('$2');

  if (looksHashed) {
    return bcrypt.compare(plainPassword, storedPassword);
  }

  if (plainPassword !== storedPassword) {
    return false;
  }

  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  await new Promise((resolve, reject) => {
    db.query(
      'UPDATE User SET password = ? WHERE user_id = ?',
      [hashedPassword, userId],
      (updateError) => {
        if (updateError) {
          reject(updateError);
          return;
        }

        resolve();
      }
    );
  });

  return true;
};

/**
 * Login API Handler
 * Validates username and password
 * Generates and returns JWT token
 */
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({ 
        error: 'Username and password are required' 
      });
    }

    // Query user and their role
    const query = `
      SELECT u.user_id, u.username, u.password, r.role_id, r.role_name
      FROM User u
      JOIN Role r ON u.role_id = r.role_id
      WHERE u.username = ?
    `;

    db.query(query, [username], async (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Database error' });
      }

      // Check if user exists
      if (results.length === 0) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      const user = results[0];

      // Validate password
      const validPassword = await verifyAndUpgradePassword(
        password,
        user.password,
        user.user_id
      );
      
      if (!validPassword) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      // Generate JWT token with user info
      const token = jwt.sign(
        {
          user_id: user.user_id,
          username: user.username,
          role_id: user.role_id,
          role: user.role_name
        },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        message: 'Login successful',
        token,
        user: {
          user_id: user.user_id,
          username: user.username,
          role: user.role_name
        }
      });
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

module.exports = {
  login
};
