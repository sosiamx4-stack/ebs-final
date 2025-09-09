const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const { errorHandler } = require("./middleware/errorHandler");
const { notFound } = require("./middleware/notFound");

// Import routes
const authRoutes = require("./routes/auth");
const homeRoutes = require("./routes/home");
const aboutRoutes = require("./routes/about");
const mediaRoutes = require("./routes/media");
const membershipRoutes = require("./routes/membership");
const collaboratorsRoutes = require("./routes/collaborators");
const contactRoutes = require("./routes/contact");
const uploadRoutes = require("./routes/upload");
const adminRoutes = require("./routes/admin");
const footerRoutes = require("./routes/footer");

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 1000, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});
app.use(limiter);

// CORS configuration - Allow all origins for development/testing
app.use(
  cors({
    origin: true, // Allow all origins
    credentials: true,
  })
);

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Compression middleware
app.use(compression());

// Logging middleware
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

// Serve static files with CORS headers
app.use(
  "/uploads",
  (req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET");
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, X-Requested-With, Content-Type, Accept"
    );
    console.log("Static file request:", req.url);
    next();
  },
  express.static("uploads")
);

// Health check endpoint

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
    cors: {
      policy: "Allow all origins",
      requestOrigin: req.headers.origin || "none",
    },
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/home", homeRoutes);
app.use("/api/about", aboutRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/membership", membershipRoutes);
app.use("/api/collaborators", collaboratorsRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/footer", footerRoutes);

// API documentation
if (process.env.NODE_ENV === "development") {
  const swaggerUi = require("swagger-ui-express");
  const swaggerSpec = require("./config/swagger");
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

// Handle favicon.ico requests
app.get("/favicon.ico", (req, res) => {
  res.status(204).end(); // No Content - browsers will use their default favicon
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Server URL: http://localhost:${PORT}`);
  if (process.env.NODE_ENV === "development") {
    console.log(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
  }
  console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
  console.log(`📁 Static Files: http://localhost:${PORT}/uploads`);
  console.log(`🔗 API Base URL: http://localhost:${PORT}/api`);
});

module.exports = app;
