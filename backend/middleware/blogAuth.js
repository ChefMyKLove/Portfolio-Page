/**
 * Blog admin authentication
 * Protects blog write routes. The key is read from BLOG_ADMIN_KEY (set it in
 * Railway) and sent by the editor as the X-API-Key header. Fails closed: if the
 * env var is missing, every write is refused.
 */
const crypto = require('crypto');
const { createRateLimiter } = require('./rateLimiter');

// Brute-force guard: 10 attempts per minute per IP per path
const blogAuthLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    max: 10,
    message: 'Too many attempts. Please wait a minute.'
});

const digest = (value) => crypto.createHash('sha256').update(String(value)).digest();

const requireBlogAdmin = (req, res, next) => {
    const expected = process.env.BLOG_ADMIN_KEY;
    if (!expected) {
        console.error('⚠️  BLOG_ADMIN_KEY not set; refusing blog write');
        return res.status(503).json({ error: 'Blog editing is not configured' });
    }

    const given = req.headers['x-api-key'];
    if (!given) return res.status(401).json({ error: 'Admin key required' });

    // Compare fixed-length digests so length and timing leak nothing
    if (!crypto.timingSafeEqual(digest(given), digest(expected))) {
        return res.status(403).json({ error: 'Invalid admin key' });
    }
    next();
};

module.exports = { requireBlogAdmin: [blogAuthLimiter, requireBlogAdmin] };
