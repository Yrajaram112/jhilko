export const ERROR_CODES = {
  // Auth
  AUTH_INVALID_OTP: 'Invalid or expired OTP',
  AUTH_TOO_MANY_ATTEMPTS: 'Too many OTP attempts. Try again in 1 hour',
  AUTH_TOKEN_EXPIRED: 'Session expired. Please log in again',
  AUTH_UNAUTHORIZED: 'You do not have permission to do this',
  AUTH_PARTNER_KYC_PENDING: 'Your KYC is under review. We will notify you once approved',
  AUTH_PARTNER_SUSPENDED: 'Your partner account has been suspended',

  // Orders
  ORDER_NOT_FOUND: 'Order not found',
  ORDER_CITY_NOT_COVERED: 'We do not deliver to this city yet',
  ORDER_INVALID_TRANSITION: 'This status change is not allowed',
  ORDER_PAYMENT_REQUIRED: 'Complete payment before proceeding',
  ORDER_ALREADY_CANCELLED: 'This order has already been cancelled',
  ORDER_CANNOT_CANCEL: 'Order cannot be cancelled at this stage',

  // Products
  PRODUCT_NOT_FOUND: 'Product not found',
  PRODUCT_UNAVAILABLE: 'This product is not available in the selected city',

  // Partners
  PARTNER_NOT_FOUND: 'Partner not found',
  PARTNER_UNAVAILABLE: 'No partners available in this city right now. Try again soon.',
  PARTNER_DUPLICATE: 'A partner with this phone number already exists',

  // Payments
  PAYMENT_FAILED: 'Payment could not be processed. Please try again.',
  PAYMENT_ALREADY_COMPLETED: 'This order has already been paid for',
  PAYMENT_WEBHOOK_INVALID: 'Invalid payment callback signature',
  PAYMENT_IDEMPOTENCY_REQUIRED: 'Idempotency key is required for payment requests',

  // Validation
  VALIDATION_ERROR: 'Please check your input',
  PHONE_INVALID: 'Enter a valid Nepal phone number (98XXXXXXXX)',

  // Generic
  NOT_FOUND: 'Resource not found',
  SERVER_ERROR: 'Something went wrong. Our team has been notified.',
  RATE_LIMITED: 'Too many requests. Please slow down.',
  DUPLICATE_ENTRY: 'This record already exists',

  // Promo
  PROMO_INVALID: 'Promo code is invalid or expired',
  PROMO_NOT_APPLICABLE: 'Promo code does not apply to this order',
  PROMO_LIMIT_REACHED: 'Promo code usage limit reached',
} as const;

export type ErrorCode = keyof typeof ERROR_CODES;
