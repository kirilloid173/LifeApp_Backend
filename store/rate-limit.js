import { ipKeyGenerator, rateLimit } from 'express-rate-limit';

const messageLimiter = rateLimit({
    windowMs: 10 * 1000,
    limit: 15,
    keyGenerator: (req) => {
        const tokenUser = req.cookies.userAuthToken;
        return tokenUser || ipKeyGenerator(req);
    },
    message: { error: 'too_much_messages_requests' },
});

const loginRegLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 5,
    message: { error: 'too_much_login_reg_requests' },
});

const commonLimiter = rateLimit({
    windowMs: 2 * 60 * 1000,
    limit: 150,
    message: { error: 'too_much_common_requests' },
});

export { messageLimiter, loginRegLimiter, commonLimiter };
