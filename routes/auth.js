const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

/**
 * POST /login
 * User login endpoint
 * Body: { username, password }
 * Returns: { token, user }
 */
router.post('/login', authController.login);

module.exports = router;
