import { initializeDatabase } from "../config/database.js";
import crypto from "crypto";
import { WebhookDeliveryService } from "./WebhookDeliveryService.js";

export class EventService {
    static async createEvent(eventData) {
        const db = await initializeDatabase();
        const { eventType, source, payload, idempotencyKey } = eventData;
        const id = crypto.randomUUID();

        console.log(`🎯 Creating event: ${eventType} with ID: ${id}`);

        try {
            await db.run("BEGIN TRANSACTION");

            if (idempotencyKey) {
                const existing = await db.get(
                    "SELECT id FROM events WHERE idempotency_key = ?",
                    [idempotencyKey]
                );
                if (existing) {
                    console.log(`⚡ Duplicate event detected, skipping`);
                    return { id: existing.id, isDuplicate: true };
                }
            }

            await db.run(
                `INSERT INTO events (id, event_type, source, payload, idempotency_key) 
         VALUES (?, ?, ?, ?, ?)`,
                [id, eventType, source, JSON.stringify(payload), idempotencyKey]
            );

            console.log(`✅ Event stored in database`);

            // Trigger webhook delivery asynchronously
            console.log(`🚀 Scheduling webhook delivery...`);
            setTimeout(() => {
                console.log(
                    `🎬 Webhook delivery starting NOW for event: ${eventType}`
                );
                WebhookDeliveryService.deliverToSubscribers(
                    id,
                    eventType,
                    payload
                )
                    .then(() => {
                        console.log(
                            `✅ Webhook delivery completed for ${eventType}`
                        );
                    })
                    .catch((err) => {
                        console.error("❌ Webhook delivery error:", err);
                    });
            }, 100);

            await db.run("COMMIT");
            console.log(`📦 Event creation complete: ${id}`);
            return { id, isDuplicate: false };
        } catch (error) {
            await db.run("ROLLBACK");
            console.error(`💥 Event creation failed:`, error);
            throw error;
        }
    }

    static async getEvents(page = 1, limit = 20) {
        const db = await initializeDatabase();
        const offset = (page - 1) * limit;
        const events = await db.all(
            "SELECT * FROM events ORDER BY created_at DESC LIMIT ? OFFSET ?",
            [limit, offset]
        );
        return events;
    }
}
