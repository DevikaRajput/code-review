const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const aiRoutes = require("./routes/ai.routes");

const app = express();


app.use(
  cors({
    origin: "*", 
  })
);


app.use(express.json({ limit: "10kb" })); 


const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 50,
  message: {
    success: false,
    message: "Too many requests, try again later",
  },
});

app.use("/ai", limiter);


app.get("/", (req, res) => {
  res.send("🚀 AI Code Reviewer API is running");
});


app.use("/ai", aiRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});


app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
});

module.exports = app;