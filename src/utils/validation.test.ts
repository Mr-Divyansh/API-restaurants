import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hasValidationErrors,
  INITIAL_ENQUIRY_VALUES,
  isValidEmail,
  isValidMobile,
  validateEnquiryForm,
} from './validation';

test('email validation accepts valid emails and rejects malformed ones', () => {
  assert.equal(isValidEmail('ananya@spicekitchen.in'), true);
  assert.equal(isValidEmail('manager+ops@hotelgroup.co.in'), true);
  assert.equal(isValidEmail(''), false);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail('owner@domain'), false);
});

test('mobile validation accepts Indian and formatted numbers and rejects invalid ones', () => {
  assert.equal(isValidMobile('9876543210'), true);
  assert.equal(isValidMobile('+91 98765 43210'), true);
  assert.equal(isValidMobile('91-9876543210'), true);
  assert.equal(isValidMobile('12345'), false);
  assert.equal(isValidMobile('98765abcde'), false);
  assert.equal(isValidMobile(''), false);
});

test('validateEnquiryForm returns errors for empty required fields', () => {
  const errors = validateEnquiryForm(INITIAL_ENQUIRY_VALUES);
  assert.equal(hasValidationErrors(errors), true);
  assert.ok(errors.fullName);
  assert.ok(errors.restaurantName);
  assert.ok(errors.mobileNumber);
  assert.ok(errors.email);
  assert.ok(errors.city);
  assert.ok(errors.businessType);
  assert.equal(errors.numberOfTables, undefined);
});

test('validateEnquiryForm validates optional table count only when provided', () => {
  const validPayload = {
    fullName: 'Rohan Mehta',
    restaurantName: 'Tandoor Courtyard',
    mobileNumber: '+91 98201 44556',
    email: 'rohan@tandoorcourtyard.in',
    city: 'Mumbai',
    businessType: 'Independent Restaurant',
    numberOfTables: '',
    preferredContact: 'WhatsApp' as const,
    message: 'Looking for QR ordering and KOT setup.',
  };

  assert.equal(hasValidationErrors(validateEnquiryForm(validPayload)), false);

  const invalidTables = validateEnquiryForm({
    ...validPayload,
    numberOfTables: '0',
  });
  assert.ok(invalidTables.numberOfTables);

  const validTables = validateEnquiryForm({
    ...validPayload,
    numberOfTables: '24',
  });
  assert.equal(hasValidationErrors(validTables), false);
});
