const session = require('express-session');
const LIFETIME = 24 * 60 * 60 * 1000;

class SessionStore extends session.Store {

    constructor(pool) {
        super();
        this.pool = pool;
    }

    get(sessionId, callback) {
        this.pool.execute('SELECT expires_at, data FROM sessions WHERE session_id = ? LIMIT 1', [sessionId])
            .then(async ([rows]) => {
                const storedSession = rows[0];
                if (!storedSession) return callback(null, null);

                if (Number(storedSession.expires_at) <= Date.now()) {
                    await this.destroy(sessionId, (error) => {
                        if (error) return callback(error);
                        callback(null, null);
                    });
                    return;
                }

                callback(null, JSON.parse(storedSession.data));
            }).catch(callback);
    }

    set(sessionId, sessionData, callback = () => {
    }) {
        let sesData;
        try {
            sesData = JSON.stringify(sessionData);
        } catch (error) {
            callback(error);
            return;
        }

        const cookieExpiry = sessionData.cookie?.expires ? Date.parse(sessionData.cookie.expires) : Date.now() + (sessionData.cookie.maxAge || LIFETIME);
        const expiresAt = cookieExpiry ? cookieExpiry : Date.now() + LIFETIME;

        this.pool.execute(`INSERT INTO sessions (session_id, expires_at, data)
                           VALUES (?, ?, ?) ON DUPLICATE KEY
        UPDATE expires_at =
        VALUES (expires_at), data =
        VALUES (data)`, [sessionId, expiresAt, sesData])
            .then(() => callback(null))
            .catch(callback);
    }

    destroy(sessionId, callback = () => {
    }) {
        this.pool.execute('DELETE FROM sessions WHERE session_id = ?', [sessionId])
            .then(() => callback(null))
            .catch(callback);
    }

    touch(sessionId, sessionData, callback = () => {
    }) {
        const cookieExpiry = sessionData.cookie?.expires ? Date.parse(sessionData.cookie.expires) : Date.now() + (sessionData.cookie?.maxAge || LIFETIME);
        const expiresAt = cookieExpiry ? cookieExpiry : Date.now() + LIFETIME;

        this.pool.execute('UPDATE sessions SET expires_at = ? WHERE session_id = ?', [expiresAt, sessionId])
            .then(() => callback(null))
            .catch(callback);
    }
}

module.exports = SessionStore;
