export const MESSAGES = {
  COMMON: {
    INTERNAL_SERVER_ERROR: "Something went wrong. Please try again later",
    VALIDATION_FAILED: "Please check the provided information",
    NOT_FOUND: "Requested resource not found",
  },

  TENANT: {
    CREATED: "Tenant created successfully",
    NOT_FOUND: "Tenant not found",
    ALREADY_EXISTS: "A tenant with this slug already exists",
    NAME_MISSING: "Tenant name is required",
    SLUG_MISSING: "Tenant slug is required",
    MISSING_FIELD: "Required fields are missing",
  },

  AUTH: {
    ALREADY_EXIST: "An account with this email already exists",
    NOT_FOUND: "User account not found",
    CREATED: "Account created successfully",
    INVALID_VALUE: "Invalid email or password",
    NOT_ACTIVE: "Your account is inactive. Please contact support",
    LOGIN_SUCCESS: "Login successful",
    INVALID_REFRESH_TOKEN: "Your session is invalid or has expired. Please log in again",
    SESSION_EXPIRED: "Your session has expired. Please log in again",
    LOGOUT_SUCCESS: "Logout successfull"
  },
} as const;