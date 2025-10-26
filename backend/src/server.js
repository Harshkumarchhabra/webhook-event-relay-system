import express from "express";
import cors from "cors";
import helmet from "helmet";
import eventRoutes from "./routes/events.js";
import webhookRoutes from "./routes/webhooks.js";
import { initializeDatabase } from "./config/database.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize database on startup
initializeDatabase().then(() => {
    console.log("Database initialized");
});

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use("/api/events", eventRoutes);
app.use("/api/webhooks", webhookRoutes);

app.get("/health", (req, res) => {
    res.json({ status: "OK", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
