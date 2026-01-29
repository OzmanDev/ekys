import { AuthTokens, LoginCredentials, User, VerificationStatus, OnboardingDraft, SubmissionsResponse } from '../../domain/entities';
import { ApiError, ApiErrorResponse } from '../../core/error';
import { API_BASE_URL, API_ENDPOINTS } from '../../core/constants';

let getTokens: (() => AuthTokens | null) | null = null;
let onRefreshTokens: ((tokens: AuthTokens) => void) | null = null;
let onSessionExpired: (() => void) | null = null;

export function configureRemoteDataSource(config: {
    getTokens: () => AuthTokens | null;
    onRefreshTokens: (tokens: AuthTokens) => void;
    onSessionExpired: () => void;
}) {
    getTokens = config.getTokens;
    onRefreshTokens = config.onRefreshTokens;
    onSessionExpired = config.onSessionExpired;
}

async function handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        const body = (await response.json()) as ApiErrorResponse;
        throw new ApiError(
            body.error.code,
            body.error.message,
            response.status,
            body.error.details?.fieldErrors
        );
    }
    return response.json() as Promise<T>;
}

async function refreshAccessToken(): Promise<AuthTokens | null> {
    const tokens = getTokens?.();
    if (!tokens?.refreshToken) return null;

    try {
        const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.AUTH.REFRESH}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken: tokens.refreshToken }),
        });

        if (!response.ok) return null;
        const newTokens = (await response.json()) as AuthTokens;
        onRefreshTokens?.(newTokens);
        return newTokens;
    } catch {
        return null;
    }
}

async function authenticatedFetch(
    url: string,
    options: RequestInit = {},
    retried = false
): Promise<Response> {
    const tokens = getTokens?.();
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string>),
    };

    if (tokens?.accessToken) {
        headers['Authorization'] = `Bearer ${tokens.accessToken}`;
    }

    const response = await fetch(url, { ...options, headers });

    if (response.status === 401 && !retried) {
        const newTokens = await refreshAccessToken();
        if (newTokens) {
            return authenticatedFetch(url, options, true);
        }
        onSessionExpired?.();
    }

    return response;
}

export class RemoteDataSource {
    // Auth
    async login(credentials: LoginCredentials): Promise<AuthTokens> {
        const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.AUTH.LOGIN}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials),
        });
        return handleResponse<AuthTokens>(response);
    }

    // User
    async getMe(): Promise<User> {
        const response = await authenticatedFetch(`${API_BASE_URL}${API_ENDPOINTS.ME}`);
        return handleResponse<User>(response);
    }

    // Onboarding
    async submitOnboarding(
        draft: OnboardingDraft,
        idempotencyKey?: string
    ): Promise<{ message: string; verification: { status: string; updatedAt: string } }> {
        const headers: Record<string, string> = {};
        if (idempotencyKey) {
            headers['X-Idempotency-Key'] = idempotencyKey;
        }

        const response = await authenticatedFetch(`${API_BASE_URL}${API_ENDPOINTS.ONBOARDING.SUBMIT}`, {
            method: 'POST',
            headers,
            body: JSON.stringify(draft),
        });
        return handleResponse(response);
    }

    // Verification
    async getVerificationStatus(): Promise<VerificationStatus> {
        const response = await authenticatedFetch(
            `${API_BASE_URL}${API_ENDPOINTS.VERIFICATION.STATUS}`
        );
        return handleResponse<VerificationStatus>(response);
    }

    async getSubmissions(): Promise<SubmissionsResponse> {
        const response = await authenticatedFetch(
            `${API_BASE_URL}${API_ENDPOINTS.VERIFICATION.SUBMISSIONS}`
        );
        return handleResponse<SubmissionsResponse>(response);
    }

    async updateVerificationStatus(status: string, reasons?: string[]): Promise<VerificationStatus> {
        const response = await authenticatedFetch(
            `${API_BASE_URL}${API_ENDPOINTS.VERIFICATION.STATUS}`,
            {
                method: 'PUT',
                body: JSON.stringify({ status, reasons: reasons || [] }),
            }
        );
        return handleResponse<VerificationStatus>(response);
    }
}
