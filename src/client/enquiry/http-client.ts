export type SubmitOutcome =
  | { kind: "success"; reference: string }
  | { kind: "conflict"; message: string }
  | { kind: "rate_limited"; message: string }
  | { kind: "uncertain"; message: string }
  | { kind: "rejected"; message: string };

const REFERENCE_PATTERN = /^[A-Z0-9]{8}$/i;

export async function postEnquiry(
  payload: Record<string, string>,
): Promise<SubmitOutcome> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return {
      kind: "uncertain",
      message:
        "You appear to be offline. Check your connection and retry, or call us below.",
    };
  }

  try {
    const response = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal:
        typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
          ? AbortSignal.timeout(15000)
          : undefined,
    });

    let result: { reference?: unknown; error?: unknown } | null = null;
    const contentType = response.headers?.get?.("content-type") ?? "";
    if (contentType.toLowerCase().includes("application/json")) {
      try {
        result = (await response.json()) as {
          reference?: unknown;
          error?: unknown;
        };
      } catch {
        result = null;
      }
    }

    if (
      response.ok &&
      result &&
      typeof result.reference === "string" &&
      REFERENCE_PATTERN.test(result.reference)
    ) {
      return { kind: "success", reference: result.reference };
    }

    const serverError =
      result && typeof result.error === "string" ? result.error : null;

    if (response.status === 409) {
      return {
        kind: "conflict",
        message:
          serverError ||
          "This enquiry reference conflicts with an earlier submission. Please review and try again.",
      };
    }

    if (response.status === 429) {
      return {
        kind: "rate_limited",
        message:
          serverError ||
          "Too many requests right now. Please wait a moment and try again, or call us below.",
      };
    }

    if (response.status >= 500 || !result) {
      return {
        kind: "uncertain",
        message:
          serverError ||
          "We could not confirm your enquiry. Please retry or call us below.",
      };
    }

    return {
      kind: "rejected",
      message: serverError || "Please check the form and retry.",
    };
  } catch (err) {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return {
        kind: "uncertain",
        message:
          "You appear to be offline. Check your connection and retry, or call us below.",
      };
    }
    if (
      err instanceof Error &&
      (err.name === "TimeoutError" || err.name === "AbortError")
    ) {
      return {
        kind: "uncertain",
        message: "The request timed out. Please retry or call us below.",
      };
    }
    return {
      kind: "uncertain",
      message:
        "We could not confirm your enquiry. Please retry or call us below.",
    };
  }
}
