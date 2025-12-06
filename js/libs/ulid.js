// Taken from ulid/javascript
const ENCODING = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // Crockford's Base32
const ENCODING_LEN = 32; // from ENCODING.length;
const TIME_MAX = 281474976710655; // from Math.pow(2, 48) - 1;
const TIME_LEN = 10;
const RANDOM_LEN = 16;

/**
 * Decode time from a ULID
 * @param {string} id
 * @returns {number} The decoded timestamp
 */
export function decodeTime(id) {
    if (id.length !== TIME_LEN + RANDOM_LEN) {
        throw new Error("Malformed ULID");
    }
    const time = id
        .substr(0, TIME_LEN)
        .toUpperCase()
        .split("")
        .reverse()
        .reduce((carry, char, index) => {
            const encodingIndex = ENCODING.indexOf(char);
            if (encodingIndex === -1) {
                throw new Error(
                    `Time decode error: Invalid character: ${char}`,
                );
            }
            return (carry += encodingIndex * Math.pow(ENCODING_LEN, index));
        }, 0);
    if (time > TIME_MAX) {
        throw new Error(`Malformed ULID: timestamp too large: ${time}`);
    }
    return time;
}
