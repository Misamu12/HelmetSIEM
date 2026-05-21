const crypto = require('crypto');

function toBase64Url(value) {
    return Buffer.from(value)
        .toString('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');
}

function fromBase64Url(value) {
    const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
    const padding = (4 - (normalized.length % 4)) % 4;
    return Buffer.from(`${normalized}${'='.repeat(padding)}`, 'base64').toString('utf8');
}

function hashPassword(password) {
    return new Promise((resolve, reject) => {
        const salt = crypto.randomBytes(16).toString('hex');
        crypto.scrypt(password, salt, 64, (error, derivedKey) => {
            if (error) {
                reject(error);
                return;
            }

            resolve(`scrypt$${salt}$${derivedKey.toString('hex')}`);
        });
    });
}

function verifyPassword(password, storedPassword) {
    return new Promise((resolve, reject) => {
        const [algorithm, salt, originalHash] = (storedPassword || '').split('$');

        if (algorithm !== 'scrypt' || !salt || !originalHash) {
            resolve(false);
            return;
        }

        crypto.scrypt(password, salt, 64, (error, derivedKey) => {
            if (error) {
                reject(error);
                return;
            }

            const originalBuffer = Buffer.from(originalHash, 'hex');
            resolve(
                originalBuffer.length === derivedKey.length &&
                crypto.timingSafeEqual(originalBuffer, derivedKey)
            );
        });
    });
}

function signToken(payload, secret, options = {}) {
    const header = {
        alg: 'HS256',
        typ: 'JWT'
    };

    const expiresIn = options.expiresIn || '8h';
    const issuedAt = Math.floor(Date.now() / 1000);
    const expiration = issuedAt + parseDuration(expiresIn);
    const body = {
        ...payload,
        iat: issuedAt,
        exp: expiration
    };

    const encodedHeader = toBase64Url(JSON.stringify(header));
    const encodedBody = toBase64Url(JSON.stringify(body));
    const signature = crypto
        .createHmac('sha256', secret)
        .update(`${encodedHeader}.${encodedBody}`)
        .digest('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');

    return `${encodedHeader}.${encodedBody}.${signature}`;
}

function verifyToken(token, secret) {
    const parts = token.split('.');
    if (parts.length !== 3) {
        throw new Error('Token invalide');
    }

    const [encodedHeader, encodedBody, signature] = parts;
    const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(`${encodedHeader}.${encodedBody}`)
        .digest('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');

    const providedBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expectedSignature);

    if (
        providedBuffer.length !== expectedBuffer.length ||
        !crypto.timingSafeEqual(providedBuffer, expectedBuffer)
    ) {
        throw new Error('Signature invalide');
    }

    const payload = JSON.parse(fromBase64Url(encodedBody));
    const now = Math.floor(Date.now() / 1000);

    if (payload.exp && now > payload.exp) {
        throw new Error('Token expiré');
    }

    return payload;
}

function parseDuration(value) {
    const match = /^(\d+)([smhd])$/.exec(value);
    if (!match) {
        return 8 * 60 * 60;
    }

    const amount = Number(match[1]);
    const unit = match[2];

    if (unit === 's') return amount;
    if (unit === 'm') return amount * 60;
    if (unit === 'h') return amount * 60 * 60;
    return amount * 60 * 60 * 24;
}

module.exports = {
    hashPassword,
    verifyPassword,
    signToken,
    verifyToken
};
