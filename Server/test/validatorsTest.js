const { test } = require('node:test');
const assert = require('node:assert');
const {
  validatePassword,
  cleanText,
  cleanEmail,
  validateEmail,
  validateFullName,
  validateBook
} = require('../utils/validators.js');

// ---------- password ----------

test('a strong password has no problems', () => {
  assert.deepStrictEqual(validatePassword('Strong#Pass123'), []);
});

test('a password shorter than 10 characters is rejected', () => {
  assert.ok(validatePassword('Aa1!aaa').length > 0);
});

test('a password without a digit is rejected', () => {
  assert.ok(validatePassword('Strong#Password').length > 0);
});

test('a password without a special character is rejected', () => {
  assert.ok(validatePassword('StrongPass1234').length > 0);
});

test('72 bytes is allowed but 73 bytes is rejected', () => {
  const ok = 'Aa1!' + 'a'.repeat(68);
  const tooLong = 'Aa1!' + 'a'.repeat(69);

  assert.deepStrictEqual(validatePassword(ok), []);
  assert.ok(validatePassword(tooLong).length > 0);
});

test('the limit counts bytes, not characters', () => {
  // 39 characters, but each "é" is 2 bytes, so 74 bytes in total
  const password = 'Aa1!' + 'é'.repeat(35);

  assert.ok(validatePassword(password).length > 0);
});

test('a password that is not a string is rejected', () => {
  assert.ok(validatePassword(12345).length > 0);
});

// ---------- cleaning ----------

test('cleanText trims spaces and turns non-strings into empty text', () => {
  assert.strictEqual(cleanText('  Sara  '), 'Sara');
  assert.strictEqual(cleanText(42), '');
});

test('cleanEmail trims and lowercases', () => {
  assert.strictEqual(cleanEmail('  Sara@Example.COM '), 'sara@example.com');
});

// ---------- email ----------

test('a normal email has no problems', () => {
  assert.deepStrictEqual(validateEmail('sara@example.com'), []);
});

test('an email without @ is rejected', () => {
  assert.ok(validateEmail('sara.example.com').length > 0);
});

test('an email longer than 255 characters is rejected', () => {
  assert.ok(validateEmail('a'.repeat(250) + '@x.com').length > 0);
});

// ---------- full name ----------

test('a normal full name has no problems', () => {
  assert.deepStrictEqual(validateFullName('Sara Ali'), []);
});

test('a one-letter name and a 101-letter name are rejected', () => {
  assert.ok(validateFullName('A').length > 0);
  assert.ok(validateFullName('A'.repeat(101)).length > 0);
});

// ---------- book ----------

const goodBook = {
  title: 'Clean Code',
  author: 'Robert C. Martin',
  category: 'Programming',
  description: 'A handbook',
  totalCopies: 3
};

test('a normal book has no problems', () => {
  assert.deepStrictEqual(validateBook(goodBook), []);
});

test('a book with an empty title is rejected', () => {
  assert.ok(validateBook({ ...goodBook, title: '' }).length > 0);
});

test('total copies must be a whole number from 1 to 1000', () => {
  assert.ok(validateBook({ ...goodBook, totalCopies: 0 }).length > 0);
  assert.ok(validateBook({ ...goodBook, totalCopies: 1001 }).length > 0);
  assert.ok(validateBook({ ...goodBook, totalCopies: 2.5 }).length > 0);
  assert.ok(validateBook({ ...goodBook, totalCopies: '3' }).length > 0);
});