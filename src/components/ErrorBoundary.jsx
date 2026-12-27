import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Application error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            background: "var(--bg)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-xl)",
              padding: "40px 32px",
              maxWidth: 420,
              boxShadow: "var(--shadow-md)",
            }}
          >
            <h1 style={{ fontSize: "1.5rem", marginBottom: 10 }}>
              Something went wrong
            </h1>
            <p
              style={{
                color: "var(--ink-secondary)",
                fontSize: "0.95rem",
                marginBottom: 24,
              }}
            >
              An unexpected error occurred while rendering this page.
            </p>
            <button
              className="qr-btn qr-btn-primary"
              onClick={() => window.location.reload()}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
