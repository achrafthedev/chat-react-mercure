const jwt = require('jsonwebtoken');

const MERCURE_PUBLISH_URL = process.env.MERCURE_PUBLISH_URL || 'http://localhost:3002/.well-known/mercure';
const MERCURE_JWT_SECRET = process.env.MERCURE_JWT_SECRET || '!ChangeThisMercureHubJWTSecretKey!';

// Helper to publish updates to Mercure
function publishToMercure(topic, data) {
    const token = jwt.sign(
        {
            mercure: {
                publish: ['*']
            }
        },
        MERCURE_JWT_SECRET,
        { algorithm: 'HS256', expiresIn: '1h' }
    );

    const params = new URLSearchParams();
    params.append('topic', topic);
    params.append('data', JSON.stringify(data));

    // Support Node native fetch (>=18) or fallback to dynamic node-fetch import
    const doFetch = typeof global.fetch === 'function' 
        ? global.fetch 
        : (...args) => import('node-fetch').then(({ default: f }) => f(...args));

    return doFetch(MERCURE_PUBLISH_URL, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params
    })
    .then(async (response) => {
        if (!response.ok) {
            const errText = await response.text();
            console.error('Mercure publication failed:', response.status, errText);
            throw new Error(`Mercure publication failed: ${response.statusText}`);
        }
        return response.text();
    })
    .catch((err) => {
        console.error('Mercure publisher error:', err);
    });
}

module.exports = { publishToMercure };
