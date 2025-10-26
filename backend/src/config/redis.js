// Simple in-memory cache for demo (replaces Redis)
class MemoryCache {
    constructor() {
        this.store = new Map();
        console.log("Using in-memory cache (Redis not available)");
    }

    async get(key) {
        const item = this.store.get(key);
        return item ? item.value : null;
    }

    async setex(key, seconds, value) {
        this.store.set(key, {
            value,
            expires: Date.now() + seconds * 1000,
        });

        // Clean expired items
        setTimeout(() => {
            for (let [k, v] of this.store.entries()) {
                if (v.expires && v.expires < Date.now()) {
                    this.store.delete(k);
                }
            }
        }, 1000);
    }

    on() {} // Mock event handlers
}

// Use memory cache instead of Redis
const redisClient = new MemoryCache();

export default redisClient;
