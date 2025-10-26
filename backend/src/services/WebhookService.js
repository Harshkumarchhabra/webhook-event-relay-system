import redisClient from "../config/redis.js";
import { initializeDatabase } from "../config/database.js";
import crypto from "crypto"; // Add this import

export class WebhookService {
    // ADD THIS MISSING METHOD:
    static async createWebhook(webhookData) {
        const db = await initializeDatabase();
        const id = crypto.randomUUID();
        const secretKey = crypto.randomBytes(32).toString("hex");

        await db.run(
            `INSERT INTO webhooks (id, name, endpoint_url, event_types, secret_key) 
             VALUES (?, ?, ?, ?, ?)`,
            [
                id,
                webhookData.name,
                webhookData.endpointUrl,
                JSON.stringify(webhookData.eventTypes),
                secretKey,
            ]
        );

        const webhook = await db.get(
            "SELECT id, name, endpoint_url, event_types, is_active, created_at FROM webhooks WHERE id = ?",
            [id]
        );

        // Parse event_types back to array
        webhook.event_types = JSON.parse(webhook.event_types);
        return webhook;
    }

    static async getWebhooks() {
        try {
            // Try cache first
            const cached = await redisClient.get("active_webhooks");
            if (cached) {
                return JSON.parse(cached);
            }
        } catch (error) {
            console.log("Cache not available, using database");
        }

        // If not cached or cache fails, get from database
        const db = await initializeDatabase();
        const webhooks = await db.all(
            // ⚠️ ADD secret_key TO THE SELECT QUERY ⚠️
            "SELECT id, name, endpoint_url, event_types, secret_key, is_active, created_at FROM webhooks WHERE is_active = true ORDER BY created_at DESC"
        );

        const parsedWebhooks = webhooks.map((wh) => ({
            ...wh,
            event_types: JSON.parse(wh.event_types),
        }));

        // Try to cache (but don't fail if cache is unavailable)
        try {
            await redisClient.setex(
                "active_webhooks",
                300,
                JSON.stringify(parsedWebhooks)
            );
        } catch (error) {
            // Ignore cache errors
        }

        return parsedWebhooks;
    }

    static async cacheWebhooks() {
        const db = await initializeDatabase();
        const webhooks = await db.all(
            "SELECT id, name, endpoint_url, event_types, secret_key FROM webhooks WHERE is_active = true"
        );

        const parsedWebhooks = webhooks.map((wh) => ({
            ...wh,
            event_types: JSON.parse(wh.event_types),
        }));

        await redisClient.setex(
            "active_webhooks",
            300,
            JSON.stringify(parsedWebhooks)
        );
    }

    // ADD THIS METHOD TOO (used by WebhookDeliveryService):
    static generateSignature(payload, secret) {
        return crypto
            .createHmac("sha256", secret)
            .update(JSON.stringify(payload))
            .digest("hex");
    }
}
