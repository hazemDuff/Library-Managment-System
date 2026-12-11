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

// Remove spaces around text. Returns '' if it is not text
function cleanText(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim();
}

// Emails are also made lowercase so Ali@x.com and ali@x.com are the same account
function cleanEmail(value) {
  return cleanText(value).toLowerCase();
}

function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email || !emailRegex.test(email) || email.length > 255) {
    return ['Please enter a valid email.'];
  }
  return [];
}

function validateFullName(fullName) {
  if (fullName.length < 2 || fullName.length > 100) {
    return ['Name must be between 2 and 100 characters.'];
  }
  return [];
}

function validateBook(book) {
  const errors = [];

  if (book.title.length < 1 || book.title.length > 100) {
    errors.push('Title must be 1 to 100 characters.');
  }
  if (book.author.length < 1 || book.author.length > 100) {
    errors.push('Author must be 1 to 100 characters.');
  }
  if (book.category.length < 1 || book.category.length > 50) {
    errors.push('Category must be 1 to 50 characters.');
  }
  if (book.description.length > 1000) {
    errors.push('Description must be at most 1000 characters.');
  }
  if (!Number.isSafeInteger(book.totalCopies) || book.totalCopies < 1 || book.totalCopies > 1000) {
    errors.push('Total copies must be a whole number from 1 to 1000.');
  }

  return errors;
}

module.exports = { validatePassword, cleanText, cleanEmail, validateEmail, validateFullName, validateBook };