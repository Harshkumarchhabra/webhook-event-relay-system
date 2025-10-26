import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { Webhooks } from "./pages/Webhooks";
import { DeliveryLogs } from "./pages/DeliveryLogs";

function App() {
    return (
        <Router>
            <div className="min-h-screen bg-gray-50">
                <nav className="bg-white shadow-sm border-b">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between h-16">
                            <div className="flex items-center">
                                <h1 className="text-xl font-bold text-gray-900">
                                    Webhook Relay System
                                </h1>
                            </div>
                            <div className="flex space-x-8">
                                <Link
                                    to="/"
                                    className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300"
                                >
                                    Webhooks
                                </Link>
                                <Link
                                    to="/logs"
                                    className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300"
                                >
                                    Delivery Logs
                                </Link>
                            </div>
                        </div>
                    </div>
                </nav>

                <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                    <Routes>
                        <Route path="/" element={<Webhooks />} />
                        <Route path="/logs" element={<DeliveryLogs />} />
                    </Routes>
                </main>
            </div>
        </Router>
    );
}

export default App;
