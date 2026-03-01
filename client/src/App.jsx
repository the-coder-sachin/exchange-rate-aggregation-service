import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [rates, setRates] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isStale, setIsStale] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const IMPORTANT = ["USD", "INR", "EUR", "GBP", "AUD", "CAD", "AED"];

  const fetchRates = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/rates`);

      setRates(res.data.rates);
      setLastUpdated(res.data.lastUpdated);
      setIsStale(res.data.isStale);
      setMessage(res.data.message);
      setError("");
    } catch (err) {
      setError("Unable to fetch rates.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  const getTimeAgo = () => {
    if (!lastUpdated) return "";
    const diff = Math.ceil((Date.now() - lastUpdated) / 1000);
    if (diff < 60) return `${diff} sec ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
    return `${Math.floor(diff / 3600)} hr ago`;
  };

  return (
    <div
      style={{
        backgroundColor: "#f5f7fa",
        minHeight: "100vh",
        padding: "40px",
        fontFamily: "Arial, sans-serif",
        color: "#111",
      }}
    >
      <div
        style={{
          maxWidth: "600px",
          margin: "0 auto",
          backgroundColor: "#ffffff",
          padding: "30px",
          borderRadius: "10px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
        }}
      >
        <h2 style={{ marginBottom: "5px", color: "#111" }}>
          💱 Exchange Rate Tracker
        </h2>

        <p style={{ fontSize: "14px", color: "#555" }}>
          Base Currency: <strong>USD</strong>
        </p>

        {loading && <p style={{ color: "#333" }}>Loading rates...</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}

        {!loading && rates && (
          <>
            {isStale && (
              <div
                style={{
                  backgroundColor: "#fff3cd",
                  padding: "10px",
                  borderRadius: "6px",
                  marginBottom: "15px",
                  color: "#856404",
                }}
              >
                ⚠ Showing last known data (may be stale)
              </div>
            )}

            <p style={{ fontSize: "13px", marginBottom: "15px", color: "#444" }}>
              <strong>Last Updated:</strong> {getTimeAgo()}
            </p>

            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                marginBottom: "20px",
              }}
            >
              <thead>
                <tr style={{ backgroundColor: "#f1f1f1" }}>
                  <th
                    style={{
                      padding: "10px",
                      textAlign: "left",
                      color: "#111",
                    }}
                  >
                    Currency
                  </th>
                  <th
                    style={{
                      padding: "10px",
                      textAlign: "right",
                      color: "#111",
                    }}
                  >
                    Rate
                  </th>
                </tr>
              </thead>
              <tbody>
                {IMPORTANT.map((cur) => (
                  <tr key={cur} style={{ borderBottom: "1px solid #eee" }}>
                    <td style={{ padding: "10px", color: "#222" }}>{cur}</td>
                    <td
                      style={{
                        padding: "10px",
                        textAlign: "right",
                        color: "#222",
                      }}
                    >
                      {rates[cur]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <button
              onClick={fetchRates}
              style={{
                padding: "10px 16px",
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              Refresh Rates
            </button>

            <p style={{ marginTop: "15px", fontSize: "12px", color: "#666" }}>
              {message}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default App;