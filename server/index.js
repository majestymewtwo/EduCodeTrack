require("dotenv").config();

const express = require("express");
const cors = require("cors");
const app = express();
const router = require("./routes");
const connectDB = require("./db");

connectDB();

// Enable CORS for development client (adjust origin in production)
app.use(cors());

app.use(express.json());
app.use('/api', router);


const PORT = process.env.SERVER_PORT ?? 4000;
const HOST = process.env.HOST ?? "0.0.0.0";
const BACKLOG = process.env.BACKLOG ?? 511;

try {
  app.listen(PORT, HOST, BACKLOG, () => {
    console.log(`Server running on PORT ${PORT}`);
  });
} catch (err) {
  console.error(`Server failed to start on PORT ${PORT}:`, err);
}
