import type { ZodIssue } from "zod";

export function mapSafeContactValidationError(issues: ZodIssue[]): string {
  const paths = new Set(issues.map((i) => String(i.path[0] ?? "")));

  if (paths.has("replyValue") || paths.has("replyChannel")) {
    return "Enter a valid phone number or email address so we can reply.";
  }
  if (paths.has("message")) {
    return "Please enter a message between 10 and 1,000 characters.";
  }
  if (paths.has("topic")) {
    return "Please choose a support topic.";
  }
  if (paths.has("orderReference")) {
    return "Order reference must be 64 characters or fewer.";
  }
  return "Please check your details and try again.";
}
