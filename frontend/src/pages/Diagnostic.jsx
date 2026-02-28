import { useState } from "react";
import { supabase } from "../utils/supabaseClient";

const Diagnostic = () => {
  const [results, setResults] = useState({});

  const checkEnvVars = () => {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
    const apiUrl = import.meta.env.VITE_API_URL;

    setResults({
      ...results,
      env: {
        supabaseUrl: url ? "✅ Present" : "❌ Missing",
        supabaseKey: key ? "✅ Present" : "❌ Missing",
        apiUrl: apiUrl ? `✅ ${apiUrl}` : "❌ Missing",
      },
    });
  };

  const testSupabase = async () => {
    try {
      const { data, error } = await supabase.auth.getSession();
      setResults({
        ...results,
        supabase: error
          ? `❌ Error: ${error.message}`
          : "✅ Supabase connection working",
      });
    } catch (error) {
      setResults({
        ...results,
        supabase: `❌ Failed: ${error.message}`,
      });
    }
  };

  const testBackend = async () => {
    try {
      const response = await fetch("http://localhost:5000");
      const text = await response.text();
      setResults({
        ...results,
        backend: `✅ Backend working: ${text}`,
      });
    } catch (error) {
      setResults({
        ...results,
        backend: `❌ Backend error: ${error.message}`,
      });
    }
  };

  const testSignup = async () => {
    try {
      const testEmail = `test${Date.now()}@example.com`;
      const { data, error } = await supabase.auth.signUp({
        email: testEmail,
        password: "test123456",
      });

      if (error) {
        setResults({
          ...results,
          signup: `❌ Signup failed: ${error.message}`,
        });
      } else {
        setResults({
          ...results,
          signup: `✅ Signup working! User: ${data.user?.email || "created"}`,
        });
      }
    } catch (error) {
      setResults({
        ...results,
        signup: `❌ Signup error: ${error.message}`,
      });
    }
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
      <h1>🔍 Linkora Diagnostic Tool</h1>

      <div style={{ marginTop: "2rem" }}>
        <button
          onClick={checkEnvVars}
          style={{
            padding: "10px 20px",
            margin: "5px",
            background: "#667eea",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Check Environment Variables
        </button>

        <button
          onClick={testSupabase}
          style={{
            padding: "10px 20px",
            margin: "5px",
            background: "#667eea",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Test Supabase Connection
        </button>

        <button
          onClick={testBackend}
          style={{
            padding: "10px 20px",
            margin: "5px",
            background: "#667eea",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Test Backend Connection
        </button>

        <button
          onClick={testSignup}
          style={{
            padding: "10px 20px",
            margin: "5px",
            background: "#667eea",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Test Signup
        </button>
      </div>

      <div
        style={{
          marginTop: "2rem",
          background: "#f5f5f5",
          padding: "1rem",
          borderRadius: "8px",
        }}
      >
        <h2>Results:</h2>
        <pre style={{ whiteSpace: "pre-wrap" }}>
          {JSON.stringify(results, null, 2)}
        </pre>
      </div>

      <div style={{ marginTop: "2rem", background: "#fff3cd", padding: "1rem", borderRadius: "8px" }}>
        <h3>⚠️ Common Issues:</h3>
        <ul>
          <li>
            <strong>Environment variables missing:</strong> Make sure .env file
            exists in frontend folder and restart dev server
          </li>
          <li>
            <strong>Supabase connection fails:</strong> Check if Supabase URL
            and anon key are correct
          </li>
          <li>
            <strong>Backend connection fails:</strong> Make sure backend is
            running on port 5000
          </li>
          <li>
            <strong>Signup fails:</strong> Check if email auth is enabled in
            Supabase Dashboard → Authentication → Providers → Email
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Diagnostic;
