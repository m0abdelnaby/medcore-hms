import axios from 'axios';

export interface ParsedApiError {
  message: string;
  fieldErrors: Record<string, string[]>;
}

export function parseApiError(
  error: unknown,
  fallback = 'An unexpected error occurred.'
): ParsedApiError {
  if (!axios.isAxiosError(error)) {
    return { message: fallback, fieldErrors: {} };
  }

  if (!error.response) {
    return {
      message: 'Unable to reach the server. Ensure Django is running on http://127.0.0.1:8000.',
      fieldErrors: {},
    };
  }

  const { status, data } = error.response;

  if (status === 401) {
    const detail =
      data && typeof data === 'object' && 'detail' in data
        ? String((data as Record<string, unknown>).detail)
        : 'Your session has expired or is invalid. Please sign in again.';
    return {
      message: detail,
      fieldErrors: {},
    };
  }

  if (status === 403) {
    return {
      message: 'You do not have permission to perform this action.',
      fieldErrors: {},
    };
  }

  if (status === 404) {
    return {
      message: 'The requested endpoint or record was not found (404).',
      fieldErrors: {},
    };
  }

  if (status >= 500) {
    return {
      message: 'Internal server error. Please try again shortly.',
      fieldErrors: {},
    };
  }

  const fieldErrors: Record<string, string[]> = {};
  let generalMessage = fallback;

  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>;

    if (typeof record.detail === 'string') {
      generalMessage = record.detail;
    } else if (Array.isArray(record.non_field_errors) && record.non_field_errors.length > 0) {
      generalMessage = String(record.non_field_errors[0]);
    }

    for (const [key, value] of Object.entries(record)) {
      if (key === 'detail' || key === 'non_field_errors') continue;
      if (Array.isArray(value)) {
        fieldErrors[key] = value.map(String);
      } else if (typeof value === 'string') {
        fieldErrors[key] = [value];
      }
    }

    if (generalMessage === fallback && Object.keys(fieldErrors).length > 0) {
      const firstField = Object.keys(fieldErrors)[0];
      generalMessage = `${firstField}: ${fieldErrors[firstField][0]}`;
    }
  }

  return { message: generalMessage, fieldErrors };
}
