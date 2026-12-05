export const PBKDF2_ALGORITHM = 'PBKDF2';
export const PBKDF2_HASH = 'SHA-256';
export const PBKDF2_ITERATIONS = 310000;
export const SALT_BYTE_LENGTH = 16; // 128-bit random salt
export const DERIVED_KEY_BITS = 256; // 256-bit (32-byte) derived key

const encoder = new TextEncoder();

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex) {
  if (typeof hex !== 'string' || hex.length === 0 || hex.length % 2 !== 0) {
    return null;
  }
  if (!/^[0-9a-fA-F]+$/.test(hex)) {
    return null;
  }
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    out[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return out;
}

function constantTimeEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function getCryptoSubtle() {
  const webCrypto = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (!webCrypto || !webCrypto.subtle || typeof webCrypto.getRandomValues !== 'function') {
    throw new Error('Web Crypto API is not available in this environment.');
  }
  return webCrypto;
}

async function deriveKeyBytes(password, saltBytes, iterations = PBKDF2_ITERATIONS) {
  const webCrypto = getCryptoSubtle();
  const keyMaterial = await webCrypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: PBKDF2_ALGORITHM },
    false,
    ['deriveBits']
  );

  const bits = await webCrypto.subtle.deriveBits(
    {
      name: PBKDF2_ALGORITHM,
      salt: saltBytes,
      iterations,
      hash: PBKDF2_HASH,
    },
    keyMaterial,
    DERIVED_KEY_BITS
  );

  return new Uint8Array(bits);
}

/**
 * Generates a unique 16-byte salt and derives a 256-bit PBKDF2-SHA256 hash.
 * Never logs passwords, salts, or hashes.
 */
export async function hashPassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    throw new Error('Password is required for hashing.');
  }

  const webCrypto = getCryptoSubtle();
  const saltBytes = new Uint8Array(SALT_BYTE_LENGTH);
  webCrypto.getRandomValues(saltBytes);

  const derivedBytes = await deriveKeyBytes(password, saltBytes, PBKDF2_ITERATIONS);

  return {
    salt: bytesToHex(saltBytes),
    hash: bytesToHex(derivedBytes),
    algorithm: PBKDF2_ALGORITHM,
    digest: PBKDF2_HASH,
    iterations: PBKDF2_ITERATIONS,
    keyLengthBits: DERIVED_KEY_BITS,
  };
}

/**
 * Verifies a candidate password against a stored hex salt and stored hex hash.
 * Safely rejects missing, malformed, or plain-text stored values without treating
 * plain text as a valid hash.
 */
export async function verifyPassword(
  password,
  storedHash,
  storedSalt,
  iterations = PBKDF2_ITERATIONS
) {
  if (
    typeof password !== 'string' ||
    typeof storedHash !== 'string' ||
    typeof storedSalt !== 'string'
  ) {
    return false;
  }

  const saltBytes = hexToBytes(storedSalt.trim());
  const expectedBytes = hexToBytes(storedHash.trim());

  // Reject malformed or plain-text values that are not valid 256-bit (64-char) hex hashes
  if (!saltBytes || saltBytes.length !== SALT_BYTE_LENGTH) {
    return false;
  }
  if (!expectedBytes || expectedBytes.length !== DERIVED_KEY_BITS / 8) {
    return false;
  }

  try {
    const actualBytes = await deriveKeyBytes(password, saltBytes, iterations);
    return constantTimeEqual(actualBytes, expectedBytes);
  } catch {
    return false;
  }
}