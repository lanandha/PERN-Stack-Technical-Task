import express from "express";
import cors from "cors";
import * as dotenv from "dotenv";
import swaggerUi from "swagger-ui-express";
import * as path from "path";
import * as fs from "fs";

// Load environment variables
dotenv.config();

import authRoutes from "./routes/authRoutes";
import propertyRoutes from "./routes/propertyRoutes";
import inquiryRoutes from "./routes/inquiryRoutes";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" })); // Support base64 image strings

// Load Swagger document
const swaggerPath = path.join(__dirname, "../swagger.json");
let swaggerDocument = {};
try {
  swaggerDocument = JSON.parse(fs.readFileSync(swaggerPath, "utf8"));
} catch (error) {
  console.error("Failed to load swagger.json", error);
}

// Expose Swagger UI
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Root Endpoint
app.get("/", (req, res) => {
  res.send("Welcome to the Real Estate Listing API! View docs at /api-docs");
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/inquiries", inquiryRoutes);

// Error Handler Middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong on the server!" });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Swagger Docs are available at http://localhost:${PORT}/api-docs`);
});

export default app;
