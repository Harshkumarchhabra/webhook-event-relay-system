import express from "express";
import { EventService } from "../services/EventService.js";

const router = express.Router();

router.post("/", async (req, res) => {
    try {
        const { eventType, source, payload, idempotencyKey } = req.body;

        if (!eventType || !source || !payload) {
            return res.status(400).json({
                error: "Missing required fields: eventType, source, payload",
            });
        }

        const result = await EventService.createEvent({
            eventType,
            source,
            payload,
            idempotencyKey,
        });

        res.status(201).json({
            id: result.id,
            status: result.isDuplicate ? "duplicate_ignored" : "created",
        });
    } catch (error) {
        console.error("Event creation error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

router.get("/", async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const events = await EventService.getEvents(
            parseInt(page),
            parseInt(limit)
        );
        res.json(events);
    } catch (error) {
        console.error("Events fetch error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

export default router;
