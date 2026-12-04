// Decision 12: the four accounts. Passwords come from environment variables,
// so none is ever committed; brand accounts name their brand by slug.
type AccountDefinition =
  | { accountName: string; role: "admin"; passwordVariable: string }
  | { accountName: string; role: "brand"; brandSlug: string; passwordVariable: string };

export const ACCOUNTS: readonly AccountDefinition[] = [
  { accountName: "admin", role: "admin", passwordVariable: "ADMIN_PASSWORD" },
  { accountName: "nordwell", role: "brand", brandSlug: "nordwell", passwordVariable: "NORDWELL_PASSWORD" },
  { accountName: "lumera", role: "brand", brandSlug: "lumera", passwordVariable: "LUMERA_PASSWORD" },
  { accountName: "peak", role: "brand", brandSlug: "peak", passwordVariable: "PEAK_PASSWORD" },
];

export type AccountPasswords = ReadonlyMap<string, string>;

// Reads every account's password, failing on the first one that is missing.
export function readAccountPasswords(env: NodeJS.ProcessEnv): AccountPasswords {
  const passwords = new Map<string, string>();
  for (const account of ACCOUNTS) {
    const password = env[account.passwordVariable];
    if (!password) {
      throw new Error(`${account.passwordVariable} is not set (the password for the "${account.accountName}" account).`);
    }
    passwords.set(account.accountName, password);
  }
  return passwords;
}
