export const MESSAGES = {
  COMMON: {
    INTERNAL_SERVER_ERROR: "Internal server error",
    VALIDATION_FAILED: "Validation failed",
    NOT_FOUND: "Resource not found",
  },

  TENANT: {
    CREATED: "Tenant created successfully",
    NOT_FOUND: "Tenant not found",
    ALREADY_EXISTS: "Tenant already exists",
    NAME_MISSING: "Tenant name is missing",
    SLUG_MISSING: "Slug is missing",
    MISSING_FIELD: "Fields are missing"
  },

  AUTH: {
    ALREADY_EXIST: "User already exist",
    NOT_FOUND: "User not found",
    CREATED: "User created successfully",
    INVALID_VALUE: "Invalid email or password",
    NOT_ACTIVE: "User is not active",
    LOGIN_SUCCESS: "Login successful",
  }
} as const;
