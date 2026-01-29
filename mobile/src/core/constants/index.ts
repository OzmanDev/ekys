export const API_BASE_URL = process.env.NODE_ENV === 'development'
    ? 'http://localhost:3000'
    : 'https://api.example.com';

export const API_ENDPOINTS = {
    AUTH: {
        LOGIN: '/v1/auth/login',
        REFRESH: '/v1/auth/refresh',
    },
    ME: '/v1/me',
    ONBOARDING: {
        SUBMIT: '/v1/onboarding/submit',
    },
    VERIFICATION: {
        STATUS: '/v1/verification/status',
        SUBMISSIONS: '/v1/verification/submissions',
    },
};

export const STORAGE_KEYS = {
    AUTH_TOKENS: 'auth_tokens',
    ONBOARDING_DRAFT: 'onboarding_draft',
    ONBOARDING_STEP: 'onboarding_step',
    THEME_MODE: 'theme_mode',
};
