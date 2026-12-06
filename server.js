const express = require("express");
const path = require("path");

const app = express();

const PORT = process.env.PORT || 3000;

const FLASK_API_URL = process.env.FLASK_API_URL || "http://127.0.0.1:5000";

app.use(express.static(path.join(__dirname, "public")))

app.get("/api/students", async(req, res) => {
    try {
        const response = await fetch(
            `${FLASK_API_URL}/api/students` 
        )
        if(!response.ok){
            return res.status(response.status).json({
                error: "Flask backend returned an error"
            });
        }
        const data = await response.json();
        res.json(data);
    } catch(error){
        res.status(500).json({
            error: "Unable to connect to Flask backend",
            details: error.message
        })
    }
})

app.get("/health", (req, res) => {
    res.json({status: "healthy"});
})

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express frontend is running on PORT: ${PORT}`);
    console.log(`Flask API: ${FLASK_API_URL}`);
})