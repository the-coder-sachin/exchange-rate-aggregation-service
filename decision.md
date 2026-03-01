# Decisions

## Which APIs did you choose and why?

Primary: ExchangeRate-API  
Reason:
- Simple JSON structure
- Reliable free tier
- Clear success/failure response format
- USD base simplifies frontend display

Fallback: Fixer API  
Reason:
- Independent provider (reduces correlated failure risk)
- Simple integration
- Useful backup when primary fails

I intentionally chose two different providers to reduce single-point-of-failure risk.

---

## What's your fallback strategy when an API fails?

Flow:

1. If fresh cache exists (less than 10 minutes old) → return cached data immediately.
2. If no fresh cache → call Primary API.
3. If Primary fails → call Fallback API.
4. If both fail → return last cached data (marked as stale).
5. If no cache exists → return 503 Service Unavailable.

This ensures:
- No blank screen
- No crash
- Graceful degradation

---

## How do you handle conflicting data from different sources?

I do not merge data from different APIs.

Strategy:
- Primary API is the source of truth.
- Fallback is only used when Primary fails.
- Whichever API successfully responds becomes the temporary source.

This avoids:
- Complex reconciliation logic
- Data inconsistency confusion
- Increased latency

Simplicity was prioritized for reliability within time constraints.

---

## What does the user see when things fail or data is stale?

If Primary works:
→ "Live data from primary API"

If Fallback is used:
→ "Fallback API used"

If cached data is used:
→ "Serving cached data" or "Showing last known data"

If data is older than TTL:
→ Response includes isStale: true so frontend can indicate it clearly.

If no data is available at all:
→ Service temporarily unavailable message.

The user always knows what state they are in.

---

## Did you do anything to improve the staleness of data?

Yes.

- Implemented 10-minute in-memory cache.
- Fresh cache prevents unnecessary API calls.
- Cache reduces rate limit risk.
- Cache improves response time.
- Staleness is explicitly flagged via `isStale`.

This improves perceived reliability without needing real-time data.

---

## What did you cut to ship in 60 minutes?

- No database (in-memory cache only)
- No Redis
- No background refresh worker
- No historical data storage
- No premium API routing logic
- No user authentication
- No currency base switching
- No monitoring dashboard

Focus was on:
Reliable data delivery + clear degraded states.

---

## What would you add with more time?

- Redis for distributed caching
- Background refresh job (cron/worker)
- Premium API routing for high-intent users
- Request-level logging + monitoring
- Circuit breaker pattern
- A/B testing on freshness indicators
- Conversion tracking improvements
- Historical rate storage

---

## Other Thoughts

The real problem here is trust, not latency.

Users don’t require millisecond-level real-time rates.
They need:
- Consistency
- Transparency
- No scary errors
- Clear freshness indicators

This solution optimizes for reliability and user confidence within strict time and budget constraints.