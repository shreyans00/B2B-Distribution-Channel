/**
 * Extracts a user-friendly error message from API error responses
 */
export function extractErrorMessage(errorData: any): string {
  if (typeof errorData.error === "string") {
    return errorData.error;
  }

  if (errorData.error && typeof errorData.error === "object") {
    // Handle Zod validation errors
    if (errorData.error.fieldErrors) {
      return Object.entries(errorData.error.fieldErrors)
        .map(([field, messages]: [string, any]) => {
          const fieldName = field
            .replace(/_/g, " ")
            .replace(/\b\w/g, (l) => l.toUpperCase());
          const msgList = Array.isArray(messages)
            ? messages.join(", ")
            : String(messages);
          return `${fieldName}: ${msgList}`;
        })
        .join("; ");
    }

    // Handle form errors
    if (errorData.error.formErrors) {
      return Array.isArray(errorData.error.formErrors)
        ? errorData.error.formErrors.join("; ")
        : String(errorData.error.formErrors);
    }

    // If it's an object but not a structured error, try to stringify useful parts
    if (errorData.error.message) {
      return errorData.error.message;
    }
  }

  if (errorData.message) {
    return errorData.message;
  }

  if (errorData.details) {
    return errorData.details;
  }

  // Fallback
  return "An error occurred. Please try again.";
}

/**
 * Safely parses JSON from a response
 */
async function safeParseJson(
  response: Response
): Promise<{ data: any; isEmpty: boolean }> {
  const text = await response.text();
  const isEmpty = !text.trim();
  if (isEmpty) {
    return { data: null, isEmpty: true };
  }
  try {
    return { data: JSON.parse(text), isEmpty: false };
  } catch (e) {
    console.warn("Failed to parse JSON response:", text.substring(0, 100));
    return { data: null, isEmpty: false };
  }
}

/**
 * Handles API response errors consistently
 */
export async function handleApiError(response: Response): Promise<string> {
  let errorMessage = "Operation failed";

  try {
    const { data: errorData } = await safeParseJson(response);
    if (errorData) {
      errorMessage = extractErrorMessage(errorData);
      return errorMessage;
    }
  } catch (e) {
    console.error("Error parsing response:", e);
  }

  // If response is not JSON or empty, use status-based messages
  errorMessage = response.statusText || `Server error (${response.status})`;

  // Map common status codes to user-friendly messages
  switch (response.status) {
    case 400:
      errorMessage = "Invalid request. Please check your input.";
      break;
    case 401:
      errorMessage = "Please log in to continue.";
      break;
    case 403:
      errorMessage = "You do not have permission to perform this action.";
      break;
    case 404:
      errorMessage = "Resource not found.";
      break;
    case 409:
      errorMessage =
        "This resource already exists or conflicts with existing data.";
      break;
    case 500:
      errorMessage = "Server error. Please try again later.";
      break;
    default:
      errorMessage = `Error ${response.status}: ${
        response.statusText || "Unknown error"
      }`;
  }

  return errorMessage;
}

/**
 * Safely parses JSON response data
 */
export async function parseResponseJson(response: Response): Promise<any> {
  if (!response.ok) {
    const errorMessage = await handleApiError(response);
    throw new Error(errorMessage);
  }

  const { data, isEmpty } = await safeParseJson(response);

  // Allow empty arrays as valid responses (products list could be empty)
  if (data === null) {
    if (isEmpty) {
      return []; // Return empty array for empty response
    }
    throw new Error("Invalid JSON response from server");
  }

  return data;
}
