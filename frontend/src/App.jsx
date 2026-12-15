
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/health/")
      .then((response) => {
        if (!response.ok) {
          throw new Error("API request failed");
        }
        return response.json();
      })
      .then((result) => {
        setData(result);
      })
      .catch((err) => {
        setError(err.message);
      });
  }, []);

  return (
    <div className="container">
      <h1>DevVault</h1>

      <p>Collaborative Developer Knowledge Platform</p>

      {error ? (
        <p className="error">{error}</p>
      ) : data ? (
        <div className="status-card">
          <h2>Backend Connected</h2>
          <p>Status: {data.status}</p>
          <p>Message: {data.message}</p>
          <p>Version: {data.version}</p>
        </div>
      ) : (
        <p>Connecting to backend...</p>
      )}
    </div>
  );
}

export default App;
