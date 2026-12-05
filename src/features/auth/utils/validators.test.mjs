import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { describe, it } from 'node:test';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const ts = require('typescript');

const validatorsPath = path.resolve(import.meta.dirname, './validators.ts');
const source = fs.readFileSync(validatorsPath, 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
});

const moduleShim = { exports: {} };
vm.runInNewContext(outputText, {
  module: moduleShim,
  exports: moduleShim.exports,
  require,
});

const {
  normalizeOtpInput,
  validateAdultDob,
  validateEmail,
  validateFullName,
  validateSignupPassword,
} = moduleShim.exports;

describe('validateAdultDob', () => {
  const refDate = new Date(Date.UTC(2026, 11, 4)); // Dec 4, 2026

  it('accepts an exact 18th birthday match', () => {
    const res = validateAdultDob('04', '12', '2008', refDate);
    assert.equal(res.isComplete, true);
    assert.equal(res.isValidDate, true);
    assert.equal(res.isAdult, true);
    assert.equal(res.dobIso, '2008-12-04');
    assert.equal(res.error, '');
  });

  it('rejects a user who turns 18 tomorrow', () => {
    const res = validateAdultDob('05', '12', '2008', refDate);
    assert.equal(res.isComplete, true);
    assert.equal(res.isValidDate, true);
    assert.equal(res.isAdult, false);
    assert.match(res.error, /18 years old/);
  });

  it('validates leap years accurately', () => {
    const validLeap = validateAdultDob('29', '02', '2008', refDate);
    assert.equal(validLeap.isValidDate, true);
    assert.equal(validLeap.isAdult, true);

    const invalidLeap = validateAdultDob('29', '02', '2007', refDate);
    assert.equal(invalidLeap.isValidDate, false);
    assert.match(invalidLeap.error, /valid calendar date/);
  });

  it('rejects impossible calendar dates like Feb 31 or future years', () => {
    const feb31 = validateAdultDob('31', '02', '1996', refDate);
    assert.equal(feb31.isValidDate, false);

    const future = validateAdultDob('01', '01', '2030', refDate);
    assert.equal(future.isValidDate, false);
  });

  it('returns incomplete without error while typing', () => {
    const typing = validateAdultDob('14', '08', '19', refDate);
    assert.equal(typing.isComplete, false);
    assert.equal(typing.error, '');
  });
});

describe('credential validators', () => {
  it('validates full name, email, and 8+ alphanumeric password rules', () => {
    assert.equal(validateFullName('Aarav Sharma'), '');
    assert.notEqual(validateFullName('A'), '');

    assert.equal(validateEmail('aarav.sharma@gmail.com'), '');
    assert.notEqual(validateEmail('invalid-email'), '');

    assert.equal(validateSignupPassword('TestPass1'), '');
    assert.notEqual(validateSignupPassword('short1'), '');
    assert.notEqual(validateSignupPassword('onlyletters'), '');
    assert.notEqual(validateSignupPassword('12345678'), '');
  });
});

describe('normalizeOtpInput', () => {
  it('handles direct paste into empty or partially filled inputs', () => {
    assert.equal(normalizeOtpInput('529418', ''), '529418');
    assert.equal(normalizeOtpInput('52-94 18', ''), '529418');
    assert.equal(normalizeOtpInput('9529418', '9'), '529418');
    assert.equal(normalizeOtpInput('5294189', '9'), '529418');
  });
});
