// Simple test to start the server
console.log("🚀 Starting Ethiopian EBIMS Society API...");

try {
  require("./src/server.js");
} catch (error) {
  console.error("❌ Error starting server:", error.message);
  console.error(error.stack);
}
