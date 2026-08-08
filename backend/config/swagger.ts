export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Vellisii Portal Backend API',
    description: 'API Documentation for the Educational Portal "Vellisii Portal". Features multi-role authentication, student, employee, lecture, attendance, doubts, and finance management.',
    version: '1.0.0',
    contact: {
      name: 'Vellisii Portal Support',
      email: 'support@vellisii.edu'
    }
  },
  servers: [
    {
      url: '/api',
      description: 'Main API Gateway'
    }
  ],
  paths: {
    '/auth/register': {
      post: {
        summary: 'Register a new system user',
        tags: ['Authentication'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string' },
                  password: { type: 'string' },
                  role: { type: 'string', enum: ['Super Admin', 'Admin', 'Manager', 'Teacher', 'Employee', 'Student'] }
                },
                required: ['name', 'email', 'password']
              }
            }
          }
        },
        responses: {
          201: { description: 'Registration successful' },
          400: { description: 'Invalid user inputs or user already exists' }
        }
      }
    },
    '/auth/login': {
      post: {
        summary: 'Log in to the platform',
        tags: ['Authentication'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string' },
                  password: { type: 'string' }
                },
                required: ['email', 'password']
              }
            }
          }
        },
        responses: {
          200: { description: 'Authentication successful. Emits tokens and session cookies.' },
          401: { description: 'Invalid credentials provided' }
        }
      }
    },
    '/auth/profile': {
      get: {
        summary: 'Get currently authenticated user details',
        tags: ['Authentication'],
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: 'Profile details retrieved successfully' },
          401: { description: 'Unauthorized request' }
        }
      }
    },
    '/students': {
      get: {
        summary: 'Query enrolled students with search, filters, pagination',
        tags: ['Student Module'],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
          { name: 'search', in: 'query', schema: { type: 'string' } }
        ],
        responses: {
          200: { description: 'Paginated students returned successfully' }
        }
      },
      post: {
        summary: 'Enroll/Register a new Student',
        tags: ['Student Module'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string' },
                  batchId: { type: 'string' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Student registered successfully' }
        }
      }
    },
    '/courses': {
      get: {
        summary: 'Get all available academic courses',
        tags: ['Course Module'],
        responses: {
          200: { description: 'Course list retrieved successfully' }
        }
      }
    },
    '/lectures': {
      get: {
        summary: 'Get list of lecture schedules',
        tags: ['Lecture Module'],
        responses: {
          200: { description: 'Lectures retrieved successfully' }
        }
      },
      post: {
        summary: 'Schedule a new lecture',
        tags: ['Lecture Module'],
        responses: {
          201: { description: 'Lecture scheduled successfully' }
        }
      }
    },
    '/attendance': {
      get: {
        summary: 'Get attendance logs',
        tags: ['Attendance Module'],
        responses: {
          200: { description: 'Attendance logs returned successfully' }
        }
      }
    },
    '/dashboard/stats': {
      get: {
        summary: 'Get CRM stats',
        tags: ['Dashboard Analytics'],
        responses: {
          200: { description: 'Metrics retrieved successfully' }
        }
      }
    }
  },
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    }
  }
};
export default swaggerDocument;
