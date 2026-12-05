import { API_CONFIG } from "@/config/api";

import {
  AuthServiceError,
  AuthSessionResponse,
  LoginCredentials,
  RequestCodePayload,
  VerifyCodePayload,
} from "../types/auth.types";

interface JsonErrorPayload {
  error?: string;
  message?: string;
}

const REQUEST_TIMEOUT_MS = 12_000;

async function postJson<TResponse>(
  path: string,
  body: unknown,
): Promise<TResponse> {
  const controller = new AbortController();
  let didTimeout = false;
  const timeoutId = setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    if (typeof __DEV__ !== 'undefined' && __DEV__) {
      console.warn('[auth.service] Network request failed:', `${API_CONFIG.baseUrl}${path}`, err);
    }
    const isAbort = didTimeout || (err instanceof Error && err.name === 'AbortError');
    throw new AuthServiceError(
      isAbort
        ? `Request to ${API_CONFIG.baseUrl} timed out. Check backend & network connectivity.`
        : `Cannot reach GoAlong server at ${API_CONFIG.baseUrl}. Ensure the backend is running.`,
      0,
      'SERVER_ERROR',
    );
  } finally {
    clearTimeout(timeoutId);
  }

  const data = (await response.json().catch(() => ({}))) as TResponse &
    JsonErrorPayload;

  if (!response.ok) {
    const errorMessage =
      data.error ||
      data.message ||
      "Unable to reach GoAlong servers right now.";

    let code: AuthServiceError["code"];
    if (response.status === 401) {
      code = "INVALID_CREDENTIALS";
    } else if (response.status === 409) {
      code = "EMAIL_EXISTS";
    } else if (response.status === 429) {
      code = "RATE_LIMITED";
    } else if (response.status >= 500) {
      code = "SERVER_ERROR";
    } else {
      code = "OTP_INVALID";
    }

    throw new AuthServiceError(errorMessage, response.status, code);
  }

  return data;
}

/** Step 2: Create account & dispatch 6-digit email verification code (POST /api/auth/request-code). */
export async function requestVerificationCode(
  payload: RequestCodePayload,
): Promise<{ message: string }> {
  if (API_CONFIG.useMockAuth) {
    await new Promise((resolve) => setTimeout(resolve, 550));
    return { message: "Verification code sent to your email" };
  }

  return postJson<{ message: string }>("/api/auth/request-code", payload);
}

/** Step 3: Verify 6-digit OTP and receive temporary token + user profile (POST /api/auth/verify-code). */
export async function verifyEmailCode(
  payload: VerifyCodePayload,
): Promise<AuthSessionResponse> {
  if (API_CONFIG.useMockAuth) {
    await new Promise((resolve) => setTimeout(resolve, 550));

    if (payload.code === "000000") {
      throw new AuthServiceError(
        "Invalid verification code. Please check the digits and try again.",
        400,
        "OTP_INVALID",
      );
    }

    return {
      token: "mock-temp-onboarding-token",
      user: {
        id: "mock-user-001",
        fullName: "Aarav Sharma",
        email: payload.email,
        onboardingComplete: false,
        preferredLanguages: [],
        interests: [],
        sessionPreferences: [],
      },
    };
  }

  return postJson<AuthSessionResponse>("/api/auth/verify-code", payload);
}

/** Existing user sign-in (POST /api/auth/login). */
export async function loginUser(
  credentials: LoginCredentials,
): Promise<AuthSessionResponse> {
  if (API_CONFIG.useMockAuth) {
    await new Promise((resolve) => setTimeout(resolve, 600));

    if (credentials.email === "unverified@example.com") {
      throw new AuthServiceError(
        "Please verify your email address before signing in.",
        401,
        "EMAIL_UNVERIFIED",
      );
    }

    return {
      token: "mock-session-token",
      user: {
        id: "mock-user-001",
        email: credentials.email,
        fullName: "GoAlong User",
        onboardingComplete: true,
      },
    };
  }

  try {
    return await postJson<AuthSessionResponse>("/api/auth/login", credentials);
  } catch (err) {
    if (
      err instanceof AuthServiceError &&
      /verify|unverified/i.test(err.message)
    ) {
      throw new AuthServiceError(err.message, err.status, "EMAIL_UNVERIFIED");
    }
    throw err;
  }
}
