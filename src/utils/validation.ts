export type PreferredContactMethod = 'Call' | 'WhatsApp' | 'Email';

export interface EnquiryFormValues {
  fullName: string;
  restaurantName: string;
  mobileNumber: string;
  email: string;
  city: string;
  businessType: string;
  numberOfTables: string;
  preferredContact: PreferredContactMethod;
  message: string;
}

export type EnquiryFormErrors = Partial<Record<keyof EnquiryFormValues, string>>;

export const BUSINESS_TYPES = [
  'Independent Restaurant',
  'Café / Bakery',
  'Quick Service Restaurant (QSR)',
  'Hotel with Restaurant Operations',
  'Cloud Kitchen',
  'Food Court / Multi-Outlet Business',
  'Other Food Business',
] as const;

export const INITIAL_ENQUIRY_VALUES: EnquiryFormValues = {
  fullName: '',
  restaurantName: '',
  mobileNumber: '',
  email: '',
  city: '',
  businessType: '',
  numberOfTables: '',
  preferredContact: 'Call',
  message: '',
};

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function normalizePhoneDigits(mobile: string): string {
  return mobile.replace(/[\s\-().+]/g, '');
}

export function isValidMobile(mobile: string): boolean {
  const trimmed = mobile.trim();
  if (!trimmed) return false;
  // Reject alphabetic characters
  if (/[a-zA-Z]/.test(trimmed)) return false;

  const digits = normalizePhoneDigits(trimmed);
  // Accept standard 10-digit Indian mobile (6-9 start) or 12-digit with 91 prefix, or 10-15 international digits
  if (digits.length === 10) {
    return /^[6-9]\d{9}$/.test(digits) || /^\d{10}$/.test(digits);
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return /^91[6-9]\d{9}$/.test(digits);
  }
  return digits.length >= 10 && digits.length <= 15 && /^\d+$/.test(digits);
}

export function validateEnquiryForm(values: EnquiryFormValues): EnquiryFormErrors {
  const errors: EnquiryFormErrors = {};

  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!values.restaurantName.trim() || values.restaurantName.trim().length < 2) {
    errors.restaurantName = 'Please enter your restaurant or business name.';
  }

  if (!values.mobileNumber.trim()) {
    errors.mobileNumber = 'Please enter a valid mobile number.';
  } else if (!isValidMobile(values.mobileNumber)) {
    errors.mobileNumber = 'Enter a valid 10-digit mobile number (e.g., +91 98XXXXXXXX).';
  }

  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Please enter a valid email address (e.g., owner@restaurant.com).';
  }

  if (!values.city.trim() || values.city.trim().length < 2) {
    errors.city = 'Please enter your city.';
  }

  if (!values.businessType.trim()) {
    errors.businessType = 'Please select your food business type.';
  }

  if (values.numberOfTables.trim()) {
    const parsed = Number(values.numberOfTables.trim());
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 2000) {
      errors.numberOfTables = 'Enter a whole number of tables between 1 and 2000.';
    }
  }

  if (!['Call', 'WhatsApp', 'Email'].includes(values.preferredContact)) {
    errors.preferredContact = 'Select a preferred contact method.';
  }

  return errors;
}

export function hasValidationErrors(errors: EnquiryFormErrors): boolean {
  return Object.keys(errors).length > 0;
}
