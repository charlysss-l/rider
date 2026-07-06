require("dotenv").config();
const express = require("express");
const pool = require("./config/db");

const app = express();
const PORT = process.env.PORT || 5000;

app.get("/health", (req, res) => {
    res.json({status: "ok"});
});

app.get("/db-test", async(req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");
        res.json({ dbTime: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});