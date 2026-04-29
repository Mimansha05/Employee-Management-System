/**
 * =====================================================
 * PASSWORD HASHING UTILITY
 * =====================================================
 * 
 * Use this script to generate bcrypt hashes for passwords
 * to use in your database.
 * 
 * Run with: node generatePasswords.js
 */

const bcrypt = require('bcrypt');

/**
 * Test credentials for the sample data
 * Modify these passwords as needed
 */
const testUsers = [
  {
    username: 'admin',
    password: 'admin123',
    role: 'Admin'
  },
  {
    username: 'hr_user',
    password: 'hr123',
    role: 'HR'
  },
  {
    username: 'emp_user',
    password: 'emp123',
    role: 'Employee'
  }
];

/**
 * Generate password hashes
 */
async function generatePasswords() {
  console.log('\n📝 PASSWORD HASHING UTILITY\n');
  console.log('='.repeat(60));

  for (const user of testUsers) {
    try {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      console.log(`\nUsername: ${user.username}`);
      console.log(`Password: ${user.password}`);
      console.log(`Role: ${user.role}`);
      console.log(`Hashed: ${hashedPassword}`);
      console.log('-'.repeat(60));
    } catch (error) {
      console.error(`Error hashing password for ${user.username}:`, error);
    }
  }

  console.log('\n✅ Use the hashed passwords above in your database.\n');
}

/**
 * Verify a password against a hash
 */
async function verifyPassword(plainPassword, hashedPassword) {
  try {
    const isMatch = await bcrypt.compare(plainPassword, hashedPassword);
    return isMatch;
  } catch (error) {
    console.error('Error verifying password:', error);
    return false;
  }
}

// Run if executed directly
if (require.main === module) {
  generatePasswords();
}

module.exports = {
  generatePasswords,
  verifyPassword
};
