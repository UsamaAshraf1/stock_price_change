import { useState, useEffect, useRef } from "react";

function App() {
  const [symbol, setSymbol] = useState("");
  const [stocks, setStocks] = useState({});
  const socketRef = useRef(null);

  // Initialize WebSocket
  useEffect(() => {
    socketRef.current = new WebSocket(
      "wss://ielapis.u2ventures.io/ws/market/feed/",
    );

    socketRef.current.onopen = () => {
      console.log("✅ Connected to WebSocket");
    };

    socketRef.current.onmessage = (event) => {
      try {
        const res = JSON.parse(event.data);
        const stock = res?.data?.data;

        if (stock?.s) {
          setStocks((prev) => ({
            ...prev,
            [stock.s]: stock,
          }));
        }
      } catch (err) {
        console.error("❌ Error parsing data:", err);
      }
    };

    socketRef.current.onerror = (error) => {
      console.error("❌ WebSocket error:", error);
    };

    socketRef.current.onclose = () => {
      console.log("🔌 WebSocket disconnected");
    };

    return () => {
      socketRef.current.close();
    };
  }, []);

  // Subscribe function
  const subscribeStock = () => {
    if (!symbol) return;

    const upperSymbol = symbol.toUpperCase();

    if (stocks[upperSymbol]) {
      alert("Already subscribed!");
      return;
    }

    const message = {
      type: "subscribe",
      symbols: [upperSymbol],
    };

    if (socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(message));
      console.log("📤 Sent:", message);
    }

    setSymbol("");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0f172a",
        color: "#fff",
        padding: "30px",
        fontFamily: "sans-serif",
      }}
    >
      <h1 style={{ marginBottom: "20px" }}>📈 Stock Dashboard</h1>

      {/* Input Section */}
      <div style={{ marginBottom: "30px" }}>
        <input
          type="text"
          placeholder="Enter stock (e.g. MCB)"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && subscribeStock()}
          style={{
            padding: "12px",
            borderRadius: "8px",
            border: "none",
            marginRight: "10px",
            width: "220px",
          }}
        />

        <button
          onClick={subscribeStock}
          style={{
            padding: "12px 18px",
            borderRadius: "8px",
            border: "none",
            background: "#22c55e",
            color: "#fff",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Subscribe
        </button>
      </div>

      {/* Cards Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: "16px",
        }}
      >
        {Object.values(stocks).map((stock) => {
          const isPositive = stock.ch >= 0;

          return (
            <div
              key={stock.s}
              style={{
                background: "#1e293b",
                padding: "18px",
                borderRadius: "14px",
                boxShadow: "0 4px 15px rgba(0,0,0,0.25)",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {/* Symbol */}
              <h2 style={{ margin: 0, fontSize: "20px", color: "#f1f5f9" }}>
                {stock.s}
              </h2>

              {/* Price */}
              <h3
                style={{
                  margin: 0,
                  fontSize: "22px",
                  color: "#38bdf8",
                  fontWeight: "bold",
                }}
              >
                Rs {stock.c}
              </h3>

              {/* Volume */}
              <p
                style={{
                  margin: 0,
                  fontSize: "14px",
                  color: "#94a3b8",
                }}
              >
                Volume: {stock.v}
              </p>

              {/* Optional small indicator */}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default App;
