import "server-only";

import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

// The stored form of an account password (Decision 12): the seed writes it and
// sign-in checks it, so it lives with the schema both of them read.
// Format: scrypt$N$r$p$salt$hash, with salt and hash in base64.
const SCRYPT_COST = 16_384;
const SCRYPT_BLOCK_SIZE = 8;
const SCRYPT_PARALLELISM = 1;
const SALT_BYTES = 16;
const KEY_BYTES = 64;

export async function hashPassword(password: string): Promise<string> {
  const settings = { N: SCRYPT_COST, r: SCRYPT_BLOCK_SIZE, p: SCRYPT_PARALLELISM, keyBytes: KEY_BYTES };
  const salt = randomBytes(SALT_BYTES);
  const key = await deriveKey(password, salt, settings);
  return ["scrypt", settings.N, settings.r, settings.p, salt.toString("base64"), key.toString("base64")].join("$");
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [algorithm, cost, blockSize, parallelism, salt, hash] = storedHash.split("$");
  if (algorithm !== "scrypt" || !salt || !hash) {
    throw new Error("A stored password hash is not in the scrypt format.");
  }
  const expected = Buffer.from(hash, "base64");
  const settings = { N: Number(cost), r: Number(blockSize), p: Number(parallelism), keyBytes: expected.length };
  const actual = await deriveKey(password, Buffer.from(salt, "base64"), settings);
  return timingSafeEqual(actual, expected);
}

type KeySettings = ScryptOptions & { keyBytes: number };

function deriveKey(password: string, salt: Buffer, { keyBytes, ...options }: KeySettings): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyBytes, options, (error, key) => (error ? reject(error) : resolve(key)));
  });
}
