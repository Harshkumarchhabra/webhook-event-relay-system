import { useState, useEffect } from "react";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "../components/ui/card";

export function DeliveryLogs() {
    const [logs, setLogs] = useState([]);

    useEffect(() => {
        loadLogs();
    }, []);

    const loadLogs = async () => {
        try {
            const response = await fetch("/api/events");
            const data = await response.json();
            setLogs(data);
        } catch (error) {
            console.error("Failed to load logs:", error);
        }
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Recent Events</h1>
            <div className="space-y-4">
                {logs.map((log) => (
                    <Card key={log.id}>
                        <CardHeader>
                            <CardTitle className="text-sm">
                                {log.event_type} from {log.source}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <pre className="text-sm bg-gray-50 p-2 rounded">
                                        {JSON.stringify(
                                            JSON.parse(log.payload),
                                            null,
                                            2
                                        )}
                                    </pre>
                                </div>
                                <div className="text-right text-sm text-gray-500 ml-4">
                                    <div>
                                        {new Date(
                                            log.created_at
                                        ).toLocaleString()}
                                    </div>
                                    <div
                                        className={`px-2 py-1 rounded mt-2 ${
                                            log.idempotency_key
                                                ? "bg-green-100 text-green-800"
                                                : "bg-gray-100 text-gray-800"
                                        }`}
                                    >
                                        {log.idempotency_key
                                            ? "Idempotent"
                                            : "Standard"}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
