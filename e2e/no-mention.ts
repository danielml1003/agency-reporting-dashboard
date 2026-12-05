import { expect } from "@playwright/test";

// The repository and its CI logs are public. When this check fails it names
// the phrase and where it appeared, but never prints the page that held it.
export function expectNoMention(text: string, phrase: string, where: string): void {
  expect(text.includes(phrase), `"${phrase}" appears in ${where}`).toBe(false);
}
