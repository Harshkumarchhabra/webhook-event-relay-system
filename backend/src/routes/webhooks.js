import express from "express";
import { WebhookService } from "../services/WebhookService.js";

const router = express.Router();

router.post("/", async (req, res) => {
    try {
        const { name, endpointUrl, eventTypes } = req.body;

        if (!name || !endpointUrl || !eventTypes) {
            return res.status(400).json({
                error: "Missing required fields: name, endpointUrl, eventTypes",
            });
        }

        const webhook = await WebhookService.createWebhook({
            name,
            endpointUrl,
            eventTypes,
        });

        res.status(201).json(webhook);
    } catch (error) {
        console.error("Webhook creation error:", error);
        res.status(500).json({
            error: "Internal server error: " + error.message,
        });
    }
});

router.get("/", async (req, res) => {
    try {
        const webhooks = await WebhookService.getWebhooks();
        res.json(webhooks);
    } catch (error) {
        console.error("Webhooks fetch error:", error);
        res.status(500).json({
            error: "Internal server error: " + error.message,
        });
    }
});

export default router;
