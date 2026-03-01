# Exchange Rate Aggregation Service

## Initial Thought Process

The core problem is not real-time precision — it is user trust.

Free users experience:
- API failures
- Stale data
- Inconsistent rates
- "Unable to fetch" errors

Instead of chasing perfect real-time accuracy, the goal was:

Ensure users always see reliable data and clearly understand how fresh it is.

So I prioritized:
- Reliability over perfection
- Clear degraded states
- Cost-aware architecture
- Shipping a working solution within 60 minutes

---

## Architecture Overview

Frontend: React  
Backend: Node.js + Express  

APIs Used:
- ExchangeRate-API (Primary)
- Fixer API (Fallback)

Request Flow:

1. If fresh cache exists → return cached data  
2. Else try Primary API  
3. If Primary fails → try Fallback  
4. If both fail → return last cached data (marked stale)  
5. If no cache exists → return 503  

This ensures users rarely see an error screen.

---

## Caching Strategy

- In-memory cache
- 10-minute TTL
- Reduces API calls
- Improves performance
- Protects against rate limits

If cached data is older than TTL:
- Response includes isStale: true
- UI indicates data may be outdated

This balances freshness with reliability.

---

## Failure Handling

Primary API fails → Fallback API data shown  
Both APIs fail → Last cached data shown (stale warning)  
No cache available → Service temporarily unavailable message  

The service never crashes and avoids blank UI states.

---

## Cost Consideration

Given the $5/day premium API budget:

- Caching minimizes external API calls
- Architecture allows future routing of high-intent users to premium API
- Current implementation focuses on stabilizing free-tier experience first

---

## What Was Cut (To Ship in 60 Minutes)

- No persistent database
- No Redis
- No background refresh worker
- No historical data
- No currency base switching
- No authentication

Focus was reliability + clarity within time constraints.

---

## What I Would Add With More Time

- Redis for distributed caching
- Background refresh job
- Premium API routing for high-intent users
- Monitoring + alerting
- Conversion tracking experiments
- Improved trust indicators in UI

---

## How to Run Locally

### Backend Setup

Step 1:
cd backend

Step 2:
npm install

Step 3:
Create a file named .env inside backend folder and add:

FIXER_API=your_fixer_url
EXCHANGE_RATE_API=your_exchange_rate_url

Step 4:
node server.js

Backend runs on:
http://localhost:5000

---

### Frontend Setup

Step 1:
cd frontend

Step 2:
npm install

Step 3:
npm start

Frontend runs on:
http://localhost:5173

---

## Design Principle

Users do not need perfect real-time data.

They need:
- Consistency
- Transparency about freshness
- Graceful failure handling
- A trustworthy experience

This solution prioritizes those principles within time and cost constraints.