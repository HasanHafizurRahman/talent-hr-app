const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';

function base64Decode(input) {
  let str = String(input).replace(/=+$/, '');
  let output = '';
  if (str.length % 4 === 1) {
    return '';
  }
  for (
    let bc = 0, bs = 0, buffer, i = 0;
    (buffer = str.charAt(i++));
    ~buffer && ((bs = bc % 4 ? bs * 64 + buffer : buffer), bc++ % 4)
      ? (output += String.fromCharCode(255 & (bs >> ((-2 * bc) & 6))))
      : 0
  ) {
    buffer = chars.indexOf(buffer);
  }
  return output;
}

/**
 * Decodes JWT token payload into an object
 * @param {string} token
 * @returns {object|null}
 */
export function parseJwt(token) {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const decodedStr = base64Decode(base64);
    if (!decodedStr) return null;
    return JSON.parse(decodedStr);
  } catch (err) {
    console.warn('Failed to parse JWT payload', err);
    return null;
  }
}
