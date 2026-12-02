export interface ContactFieldErrors {
  name?: string;
  contact?: string;
  message?: string;
}

const UNSAFE_CONTROL_CHARS =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g;

export const CONTACT_EMAIL_PATTERN =
  /^[^\s@<>()[\]\\.,;:"]+(?:\.[^\s@<>()[\]\\.,;:"]+)*@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;

export const CONTACT_HANDLE_PATTERN = /^@[a-zA-Z0-9._]{2,30}$/;

export function stripUnsafeControlChars(text: string): string {
  return text.replace(UNSAFE_CONTROL_CHARS, "");
}

export function sanitizeSingleLine(value: unknown): string {
  if (typeof value !== "string") return "";
  return stripUnsafeControlChars(value)
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function sanitizeMultiline(value: unknown): string {
  if (typeof value !== "string") return "";
  return stripUnsafeControlChars(value)
    .replace(/\r\n?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function validateOptionalContact(contact: string): string | null {
  if (!contact) return null;
  if (contact.length > 100) {
    return "Contact must be 100 characters or fewer.";
  }
  if (contact.startsWith("@")) {
    return CONTACT_HANDLE_PATTERN.test(contact)
      ? null
      : "Instagram handles must start with @ and use 2–30 valid characters.";
  }
  if (contact.includes("@")) {
    return CONTACT_EMAIL_PATTERN.test(contact)
      ? null
      : "Please enter a valid email address (for example, name@example.com).";
  }
  if (/[<>]/.test(contact) || contact.length < 2) {
    return "Contact must be at least 2 valid characters.";
  }
  return null;
}

export function validateContactFields(
  nameVal: string,
  contactVal: string,
  messageVal: string,
): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  const cleanName = sanitizeSingleLine(nameVal);
  const cleanContact = sanitizeSingleLine(contactVal);
  const cleanMessage = sanitizeMultiline(messageVal);

  if (cleanName.length < 2 || cleanName.length > 80) {
    errors.name = "Please enter your name (2 to 80 characters).";
  }

  const contactErr = validateOptionalContact(cleanContact);
  if (contactErr) {
    errors.contact = contactErr;
  }

  if (cleanMessage.length < 2 || cleanMessage.length > 1500) {
    errors.message = "Please write a message between 2 and 1500 characters.";
  }

  return errors;
}
