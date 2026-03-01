require("dotenv").config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(
  cors({
    origin: "https://exchange-rate-aggregation-service.vercel.app",
    methods: ["GET"],
  }),
);

const PORT = process.env.PORT || 5000;

// In-memory cache
let cachedData = null;
let lastFetched = null;

// 10 min cache TTL
const CACHE_TTL = 10 * 60 * 1000;

// Axios instance with timeout (important)
const http = axios.create({
  timeout: 5000,
});

// Primary API (ExchangeRate-API)
async function fetchPrimary() {
  const res = await http.get(process.env.EXCHANGE_RATE_API);

  if (res.data && res.data.result === "success") {
    return {
      rates: res.data.conversion_rates,
      source: "ExchangeRate-API",
    };
  }

  throw new Error("Primary API failed");
}

// Fallback API (Fixer)
async function fetchFallback() {
  const res = await http.get(process.env.FIXER_API);

  if (res.data && res.data.success) {
    return {
      rates: res.data.rates,
      source: "Fixer",
    };
  }

  throw new Error("Fallback API failed");
}

app.get("/rates", async (req, res) => {
  const now = Date.now();

  // ✅ 1. Serve fresh cache (cost saving + faster response)
  if (cachedData && now - lastFetched < CACHE_TTL) {
    return res.json({
      ...cachedData,
      lastUpdated: lastFetched,
      isStale: false,
      message: "Serving cached data (fresh)",
    });
  }

  // ✅ 2. Try primary
  try {
    const data = await fetchPrimary();

    cachedData = data;
    lastFetched = Date.now();

    return res.json({
      ...data,
      lastUpdated: lastFetched,
      isStale: false,
      message: "Live data from primary API",
    });
  } catch (err) {
    console.log("Primary failed → trying fallback");

    // ✅ 3. Try fallback
    try {
      const data = await fetchFallback();

      cachedData = data;
      lastFetched = Date.now();

      return res.json({
        ...data,
        lastUpdated: lastFetched,
        isStale: false,
        message: "Fallback API used",
      });
    } catch (err2) {
      console.log("Both APIs failed");

      // ✅ 4. Serve stale cache if available
      if (cachedData) {
        const age = now - lastFetched;
        const isStale = age > CACHE_TTL;

        return res.json({
          ...cachedData,
          lastUpdated: lastFetched,
          isStale,
          message: "Showing last known data (API unavailable)",
        });
      }

      // ❌ 5. Total failure
      return res.status(503).json({
        message: "Service temporarily unavailable",
      });
    }
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
