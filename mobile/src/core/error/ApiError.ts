export interface ApiErrorResponse {
    error: {
        code: string;
        message: string;
        details?: {
            fieldErrors?: Record<string, string>;
        };
    };
}

export class ApiError extends Error {
    constructor(
        public code: string,
        message: string,
        public statusCode: number,
        public fieldErrors?: Record<string, string>
    ) {
        super(message);
        this.name = 'ApiError';
    }
}
