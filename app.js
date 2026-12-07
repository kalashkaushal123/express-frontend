
const express = require("express");
const path = require("path");

function createApp({
    flaskApiUrl = process.env.FLASK_API_URL || "http://127.0.0.1:5000",
    fetchImpl = global.fetch
} = {}) {
    const app = express();

    app.use(express.static(path.join(__dirname, "public")));

    app.get("/health", (req, res) => {
        res.json({ status: "healthy" });
    });

    app.get("/api/students", async (req, res) => {
        try {
            const response = await fetchImpl(
                `${flaskApiUrl}/api/students`
            );

            if (!response.ok) {
                throw new Error("Flask request failed");
            }

            const students = await response.json();
            res.json(students);

        } catch (error) {
            res.status(502).json({
                error: "Unable to connect to Flask backend"
            });
        }
    });

    return app;
}

module.exports = { createApp };
