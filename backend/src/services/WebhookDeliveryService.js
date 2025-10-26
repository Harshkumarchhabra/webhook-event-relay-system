import { initializeDatabase } from "../config/database.js";
import { WebhookService } from "./WebhookService.js";
import crypto from "crypto";
import fetch from "node-fetch";

export class WebhookDeliveryService {
    static async deliverToSubscribers(eventId, eventType, payload) {
        console.log(`🚀 STARTING webhook delivery for event: ${eventType}`);

        try {
            const webhooks = await WebhookService.getWebhooks();
            console.log(`📋 Total webhooks in system: ${webhooks.length}`);

            const subscribers = webhooks.filter((wh) =>
                wh.event_types.includes(eventType)
            );

            console.log(
                `🎯 Subscribers for ${eventType}: ${subscribers.length}`
            );

            if (subscribers.length === 0) {
                console.log(
                    `❌ No subscribers found for event type: ${eventType}`
                );
                console.log(
                    `ℹ️ Available webhooks:`,
                    webhooks.map((w) => ({
                        name: w.name,
                        events: w.event_types,
                    }))
                );
                return;
            }

            for (const webhook of subscribers) {
                console.log(
                    `📤 Delivering to: ${webhook.name} -> ${webhook.endpoint_url}`
                );
                await this.deliverToWebhook(webhook, eventId, payload);
            }

            console.log(`✅ Webhook delivery completed for ${eventType}`);
        } catch (error) {
            console.error(`💥 Webhook delivery failed:`, error);
        }
    }

    static async deliverToWebhook(webhook, eventId, payload) {
        console.log(`🔄 Starting delivery to: ${webhook.endpoint_url}`);
        const db = await initializeDatabase();

        try {
            const signature = WebhookService.generateSignature(
                payload,
                webhook.secret_key
            );

            const headers = {
                "Content-Type": "application/json",
                "X-Webhook-Signature": signature,
                "User-Agent": "AlgoHire-Webhook-Relay/1.0",
            };

            console.log(`📦 Payload:`, JSON.stringify(payload));
            console.log(`🔐 Signature generated`);

            let attempts = 0;
            const maxAttempts = 3;
            let success = false;

            while (attempts < maxAttempts && !success) {
                attempts++;
                console.log(
                    `🔄 Attempt ${attempts}/${maxAttempts} to ${webhook.endpoint_url}`
                );

                try {
                    const response = await fetch(webhook.endpoint_url, {
                        method: "POST",
                        headers,
                        body: JSON.stringify(payload),
                        timeout: 5000,
                    });

                    const responseBody = await response
                        .text()
                        .catch(() => "No response body");

                    console.log(
                        `📨 Response: ${response.status} - ${response.statusText}`
                    );

                    await this.logDelivery(
                        db,
                        webhook.id,
                        eventId,
                        response.ok ? "delivered" : "failed",
                        response.status,
                        responseBody
                    );

                    if (response.ok) {
                        console.log(
                            `✅ Delivery successful to ${webhook.endpoint_url}`
                        );
                        success = true;
                        break;
                    } else {
                        console.log(`❌ Delivery failed: ${response.status}`);
                    }
                } catch (error) {
                    console.error(`💥 Delivery error:`, error.message);
                    await this.logDelivery(
                        db,
                        webhook.id,
                        eventId,
                        "failed",
                        null,
                        error.message
                    );
                }

                if (attempts < maxAttempts) {
                    console.log(`⏳ Waiting before retry...`);
                    await new Promise((resolve) =>
                        setTimeout(resolve, 1000 * attempts)
                    );
                }
            }

            if (!success) {
                console.log(
                    `❌ All delivery attempts failed for ${webhook.endpoint_url}`
                );
            }
        } catch (error) {
            console.error(`💥 Fatal delivery error:`, error);
        }
    }

    static async logDelivery(
        db,
        webhookId,
        eventId,
        status,
        responseCode,
        responseBody
    ) {
        try {
            await db.run(
                `INSERT INTO delivery_logs (id, webhook_id, event_id, status, response_code, response_body, attempts, last_attempt_at) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    crypto.randomUUID(),
                    webhookId,
                    eventId,
                    status,
                    responseCode,
                    responseBody,
                    1,
                    new Date().toISOString(),
                ]
            );
            console.log(`📝 Logged delivery: ${status}`);
        } catch (error) {
            console.error(`❌ Failed to log delivery:`, error);
        }
    }
}
