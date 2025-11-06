import { body, param, query, validationResult } from 'express-validator';

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Validation errors detected:', JSON.stringify(errors.array(), null, 2));
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// User registration validation
const validateUserRegistration = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  
  body('phone')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please provide a valid 10-digit phone number'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Password confirmation does not match password');
      }
      return true;
    }),
  
  body('address')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Address must be between 10 and 500 characters'),
  
  handleValidationErrors
];

// User login validation
const validateUserLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  handleValidationErrors
];


// Application submission validation - simplified like grievances
const validateApplicationSubmission = [
  body('type')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Application type is required and must be between 1 and 100 characters'),
  
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  
  // Make description optional like grievances - only validate if provided
  body('description')
    .optional()
    .trim()
    .isLength({ min: 5, max: 2000 })
    .withMessage('Description must be between 5 and 2000 characters if provided'),
  
  // Make name validation more flexible
  body('applicantName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Applicant name must be between 2 and 50 characters'),
  
  // Email validation - optional but validate if provided
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please provide a valid email address'),
  
  // Phone validation - optional but validate if provided
  body('phone')
    .optional()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please provide a valid 10-digit phone number'),
  
  // Priority/urgency validation - optional
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent', 'normal'])
    .withMessage('Invalid priority level'),
  
  body('urgencyLevel')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent', 'normal', 'very-urgent'])
    .withMessage('Invalid urgency level'),
  
  handleValidationErrors
];

// Grievance submission validation
const validateGrievanceSubmission = [
  body('category')
    .isIn([
      'water_supply',
      'electricity',
      'road_repair',
      'street_lights',
      'drainage',
      'garbage_collection',
      'healthcare',
      'education',
      'corruption',
      'other'
    ])
    .withMessage('Invalid grievance category'),
  
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  
  body('description')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority level'),
  
  body('location.address')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Address must be between 5 and 200 characters'),
  
  handleValidationErrors
];

// Scheme search validation
const validateSchemeSearch = [
  query('q')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search query must be between 1 and 100 characters'),
  
  query('category')
    .optional()
    .isIn([
      'agriculture',
      'education',
      'healthcare',
      'housing',
      'employment',
      'women_welfare',
      'senior_citizens',
      'disabled_welfare',
      'social_security',
      'infrastructure',
      'environment',
      'other'
    ])
    .withMessage('Invalid category'),
  
  query('department')
    .optional()
    .isIn([
      'agriculture',
      'education',
      'health',
      'rural_development',
      'women_child_development',
      'social_justice',
      'labour',
      'housing',
      'finance',
      'other'
    ])
    .withMessage('Invalid department'),
  
  query('level')
    .optional()
    .isIn(['central', 'state', 'district', 'village'])
    .withMessage('Invalid level'),
  
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  handleValidationErrors
];

// Announcement validation
const validateAnnouncement = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  
  body('content')
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Content must be between 10 and 5000 characters'),
  
  body('type')
    .isIn([
      'general',
      'scheme_launch',
      'deadline_reminder',
      'policy_update',
      'event_notification',
      'emergency',
      'maintenance',
      'holiday',
      'other'
    ])
    .withMessage('Invalid announcement type'),
  
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority level'),
  
  body('category')
    .optional()
    .isIn([
      'schemes',
      'services',
      'events',
      'deadlines',
      'maintenance',
      'policy',
      'emergency',
      'general'
    ])
    .withMessage('Invalid category'),
  
  handleValidationErrors
];

// 🌟 SCHEME VALIDATION (Corrected Code) 🌟

// Base checks for scheme creation/update fields
const validateSchemeBase = [
    // Core details
    body('name')
        .optional()
        .trim()
        .isLength({ min: 5, max: 200 })
        .withMessage('Scheme name must be between 5 and 200 characters'),
    body('description')
        .optional()
        .trim()
        .isLength({ min: 10, max: 5000 })
        .withMessage('Description must be between 10 and 5000 characters'),
    body('category')
        .optional()
        .isIn([
            'agriculture', 'education', 'healthcare', 'housing', 'employment',
            'women_welfare', 'senior_citizens', 'disabled_welfare', 'social_security',
            'infrastructure', 'environment', 'other'
        ])
        .withMessage('Invalid scheme category'),
    body('department')
        .optional()
        .isIn([
            'agriculture', 'education', 'health', 'rural_development',
            'women_child_development', 'social_justice', 'labour',
            'housing', 'finance', 'other'
        ])
        .withMessage('Invalid scheme department'),
    body('ministry')
        .optional()
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Ministry name must be between 2 and 100 characters'),
    body('level')
        .optional()
        .isIn(['central', 'state', 'district', 'village'])
        .withMessage('Invalid scheme level'),
    body('status')
        .optional()
        .isIn(['active', 'inactive', 'suspended', 'discontinued'])
        .withMessage('Invalid scheme status'),
    
    // Eligibility - Deep checks (optional, but validated if present)
    body('eligibility.ageRange.min')
        .optional()
        .isInt({ min: 0, max: 120 })
        .withMessage('Minimum age must be a valid integer between 0 and 120'),
    body('eligibility.ageRange.max')
        .optional()
        .isInt({ min: 0, max: 120 })
        .withMessage('Maximum age must be a valid integer between 0 and 120'),
    
    // ✅ FIX APPLIED HERE: Validate the nested 'type' field which holds the number
    body('eligibility.incomeLimit.type')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Income limit amount must be a non-negative integer'),
    // Also, validate the description field for the income limit object
    body('eligibility.incomeLimit.description')
        .optional()
        .trim()
        .isLength({ max: 200 })
        .withMessage('Income limit description cannot exceed 200 characters'),
        
    body('eligibility.gender')
        .optional()
        .isIn(['all', 'male', 'female', 'other'])
        .withMessage('Invalid gender eligibility'),

    // Benefits - Deep checks
    body('benefits.type')
        .optional()
        .isIn(['monetary', 'non_monetary', 'both'])
        .withMessage('Invalid benefit type'),
    body('benefits.amount.min')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Minimum benefit amount must be a non-negative integer'),
    body('benefits.amount.max')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Maximum benefit amount must be a non-negative integer'),
    
    // Application Process - Online/Offline availability
    body('applicationProcess.online.available')
        .optional()
        .isBoolean()
        .withMessage('Online availability must be a boolean'),
    body('applicationProcess.offline.available')
        .optional()
        .isBoolean()
        .withMessage('Offline availability must be a boolean'),
];

// Validation for creating a new scheme (using same pattern as grievances)
const validateSchemeCreate = [
    body('name')
        .trim()
        .isLength({ min: 5, max: 200 })
        .withMessage('Scheme name must be between 5 and 200 characters'),
    body('description')
        .trim()
        .isLength({ min: 10, max: 5000 })
        .withMessage('Description must be between 10 and 5000 characters'),
    body('category')
        .isIn([
            'agriculture',
            'education',
            'healthcare',
            'housing',
            'employment',
            'women_welfare',
            'senior_citizens',
            'disabled_welfare',
            'social_security',
            'infrastructure',
            'environment',
            'other'
        ])
        .withMessage('Valid category is required'),
    body('department')
        .isIn([
            'agriculture',
            'education',
            'health',
            'rural_development',
            'women_child_development',
            'social_justice',
            'labour',
            'housing',
            'finance',
            'other'
        ])
        .withMessage('Valid department is required'),
    body('ministry')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Ministry name must be between 2 and 100 characters'),
    body('level')
        .isIn(['central', 'state', 'district', 'village'])
        .withMessage('Valid level is required'),
    body('benefits.type')
        .isIn(['monetary', 'non_monetary', 'both'])
        .withMessage('Benefit type must be monetary, non_monetary, or both'),
    
    // Optional fields
    body('status')
        .optional()
        .isIn(['active', 'inactive', 'suspended', 'discontinued'])
        .withMessage('Invalid scheme status'),
    
    handleValidationErrors
];

// Validation for updating an existing scheme (all fields optional, but validated if present)
const validateSchemeUpdate = [
    // Check for ID parameter, although typically handled by the route's middleware, it's safer here.
    param('id')
        .isMongoId()
        .withMessage('Invalid scheme ID format'),
    
    ...validateSchemeBase,

    handleValidationErrors 
];

// 🌟 END OF SCHEME VALIDATION 🌟

// 🌟 SERVICE VALIDATION (Corrected Code) 🌟

// Base checks for service creation/update fields (for update only - excludes basic fields)
const validateServiceBase = [
    // Hindi fields
    body('nameHindi')
        .optional()
        .trim()
        .isLength({ max: 200 })
        .withMessage('Service name in Hindi cannot exceed 200 characters'),
    body('descriptionHindi')
        .optional()
        .trim()
        .isLength({ max: 5000 })
        .withMessage('Description in Hindi cannot exceed 5000 characters'),
    
    // Eligibility - Deep checks (optional, but validated if present)
    body('eligibility.age.min')
        .optional()
        .isInt({ min: 0, max: 120 })
        .withMessage('Minimum age must be a valid integer between 0 and 120'),
    body('eligibility.age.max')
        .optional()
        .isInt({ min: 0, max: 120 })
        .withMessage('Maximum age must be a valid integer between 0 and 120'),
    body('eligibility.income.min')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Minimum income must be a non-negative integer'),
    body('eligibility.income.max')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Maximum income must be a non-negative integer'),
    body('eligibility.gender')
        .optional()
        .isArray()
        .withMessage('Gender eligibility must be an array'),
    
    // Processing time and fees
    body('processingTime')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Processing time must be a non-negative integer'),
    body('fees.amount')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Fee amount must be a non-negative integer'),
    body('fees.currency')
        .optional()
        .trim()
        .isLength({ max: 10 })
        .withMessage('Currency cannot exceed 10 characters'),
];

// Validation for creating a new service (using same pattern as grievances)
const validateServiceCreate = [
    body('name')
        .trim()
        .isLength({ min: 5, max: 200 })
        .withMessage('Service name must be between 5 and 200 characters'),
    body('description')
        .trim()
        .isLength({ min: 10, max: 5000 })
        .withMessage('Description must be between 10 and 5000 characters'),
    body('category')
        .isIn([
            'essential',
            'welfare',
            'community',
            'infrastructure',
            'environment',
            'emergency',
            'sanitation',
            'security',
            'construction',
            'maintenance',
            'information',
            'other'
        ])
        .withMessage('Valid category is required'),
    body('department')
        .isIn([
            'agriculture',
            'education',
            'health',
            'rural_development',
            'women_child_development',
            'social_justice',
            'labour',
            'housing',
            'finance',
            'other'
        ])
        .withMessage('Valid department is required'),
    body('status')
        .optional()
        .isIn(['active', 'inactive', 'maintenance', 'discontinued'])
        .withMessage('Invalid service status'),
    body('priority')
        .optional()
        .isIn(['low', 'medium', 'high', 'urgent'])
        .withMessage('Invalid priority level'),
    
    ...validateServiceBase,
    
    handleValidationErrors
];

// Validation for updating an existing service (all fields optional, but validated if present)
const validateServiceUpdate = [
    // Check for ID parameter
    param('id')
        .isMongoId()
        .withMessage('Invalid service ID format'),
    
    // All fields optional in update
    body('name')
        .optional()
        .trim()
        .isLength({ min: 5, max: 200 })
        .withMessage('Service name must be between 5 and 200 characters'),
    body('description')
        .optional()
        .trim()
        .isLength({ min: 10, max: 5000 })
        .withMessage('Description must be between 10 and 5000 characters'),
    body('category')
        .optional()
        .isIn([
            'essential',
            'welfare',
            'community',
            'infrastructure',
            'environment',
            'emergency',
            'sanitation',
            'security',
            'construction',
            'maintenance',
            'information',
            'other'
        ])
        .withMessage('Invalid service category'),
    body('department')
        .optional()
        .isIn([
            'agriculture',
            'education',
            'health',
            'rural_development',
            'women_child_development',
            'social_justice',
            'labour',
            'housing',
            'finance',
            'other'
        ])
        .withMessage('Invalid service department'),
    body('status')
        .optional()
        .isIn(['active', 'inactive', 'maintenance', 'discontinued'])
        .withMessage('Invalid service status'),
    body('priority')
        .optional()
        .isIn(['low', 'medium', 'high', 'urgent'])
        .withMessage('Invalid priority level'),
    
    ...validateServiceBase,

    handleValidationErrors 
];

// 🌟 END OF SERVICE VALIDATION 🌟

// ID parameter validation
const validateId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format'),
  
  handleValidationErrors
];

// Pagination validation
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  handleValidationErrors
];

// Status update validation
const validateStatusUpdate = [
  body('status')
    .isIn([
      'draft',
      'submitted',
      'under_review',
      'approved',
      'rejected',
      'completed',
      'open',
      'in_progress',
      'resolved',
      'closed'
    ])
    .withMessage('Invalid status'),
  
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Comment cannot exceed 500 characters'),
  
  handleValidationErrors
];

// File upload validation
const validateFileUpload = (maxSize = 10 * 1024 * 1024, allowedTypes = ['image/jpeg', 'image/png', 'application/pdf']) => {
  return (req, res, next) => {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }

    const files = Array.isArray(req.files) ? req.files : [req.files];

    for (const file of files) {
      // Check file size
      if (file.size > maxSize) {
        return res.status(400).json({
          success: false,
          message: `File ${file.name} is too large. Maximum size is ${maxSize / (1024 * 1024)}MB`
        });
      }

      // Check file type
      if (!allowedTypes.includes(file.mimetype)) {
        return res.status(400).json({
          success: false,
          message: `File ${file.name} has an invalid type. Allowed types: ${allowedTypes.join(', ')}`
        });
      }
    }

    next();
  };
};

// Sanitize input to prevent XSS
const sanitizeInput = (req, res, next) => {
  const sanitize = (obj) => {
    if (typeof obj === 'string') {
      return obj.trim().replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    }
    if (typeof obj === 'object' && obj !== null) {
      for (const key in obj) {
        // Use hasOwnProperty to only iterate over own properties
        if (Object.prototype.hasOwnProperty.call(obj, key)) { 
          if (typeof obj[key] === 'string') {
            obj[key] = obj[key].trim().replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
          } else if (typeof obj[key] === 'object') {
            sanitize(obj[key]);
          }
        }
      }
    }
    return obj;
  };

  if (req.body) {
    req.body = sanitize(req.body);
  }
  if (req.query) {
    req.query = sanitize(req.query);
  }

  next();
};

export {
  handleValidationErrors,
  validateUserRegistration,
  validateUserLogin,
  validateApplicationSubmission,
  validateGrievanceSubmission,
  validateSchemeSearch,
  validateAnnouncement,
  validateSchemeCreate,
  validateSchemeUpdate,
  validateServiceCreate,
  validateServiceUpdate,
  validateId,
  validatePagination,
  validateStatusUpdate,
  validateFileUpload,
  sanitizeInput
};