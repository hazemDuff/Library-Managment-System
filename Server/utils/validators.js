function validatePassword(password) {
  if (typeof password !== 'string') {
    return ['Password is required.'];
  }

  const errors = [];

  if (password.length < 10) {
    errors.push('Password must be at least 10 characters long.');
  }
  if (Buffer.byteLength(password, 'utf8') > 72) {
    errors.push('Password must be at most 72 bytes long.');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain a lowercase letter.');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain an uppercase letter.');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain a number.');
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    errors.push('Password must contain a special character.');
  }

  return errors;
}

module.exports = { validatePassword };