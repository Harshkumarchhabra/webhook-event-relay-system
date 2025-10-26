import { useState, useEffect } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "../components/ui/card";

export function Webhooks() {
    const [webhooks, setWebhooks] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        endpointUrl: "",
        eventTypes: "",
    });

    useEffect(() => {
        loadWebhooks();
    }, []);

    const loadWebhooks = async () => {
        try {
            const response = await fetch("/api/webhooks");
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setWebhooks(data);
        } catch (error) {
            console.error("Failed to load webhooks:", error);
            setWebhooks([]); // Set empty array on error
        }
    };

    const createWebhook = async (e) => {
        e.preventDefault();
        try {
            await fetch("/api/webhooks", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    eventTypes: formData.eventTypes
                        .split(",")
                        .map((s) => s.trim()),
                }),
            });
            setShowForm(false);
            setFormData({ name: "", endpointUrl: "", eventTypes: "" });
            loadWebhooks();
        } catch (error) {
            console.error("Failed to create webhook:", error);
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Webhook Subscriptions</h1>
                <Button onClick={() => setShowForm(true)}>Add Webhook</Button>
            </div>

            {showForm && (
                <Card className="mb-6">
                    <CardContent className="p-6">
                        <form onSubmit={createWebhook} className="space-y-4">
                            <Input
                                placeholder="Webhook Name"
                                value={formData.name}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        name: e.target.value,
                                    })
                                }
                                required
                            />
                            <Input
                                placeholder="Endpoint URL"
                                value={formData.endpointUrl}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        endpointUrl: e.target.value,
                                    })
                                }
                                required
                            />
                            <Input
                                placeholder="Event Types (comma separated)"
                                value={formData.eventTypes}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        eventTypes: e.target.value,
                                    })
                                }
                                required
                            />
                            <div className="flex gap-2">
                                <Button type="submit">Create</Button>
                                <Button
                                    variant="outline"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            <div className="grid gap-4">
                {webhooks.map((webhook) => (
                    <Card key={webhook.id}>
                        <CardHeader>
                            <CardTitle>{webhook.name}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-gray-600">
                                URL: {webhook.endpoint_url}
                            </p>
                            <p className="text-sm text-gray-600">
                                Events: {webhook.event_types.join(", ")}
                            </p>
                            <p className="text-sm text-gray-600">
                                Status:{" "}
                                {webhook.is_active ? "Active" : "Inactive"}
                            </p>
                            <p className="text-sm text-gray-500">
                                Created:{" "}
                                {new Date(webhook.created_at).toLocaleString(
                                    "en-US",
                                    {
                                        timeZone: "UTC",
                                        timeZoneName: "short",
                                    }
                                )}
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
