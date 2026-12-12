import "./auth-loader.css";

export function AuthLoader() {
  return (
    <div className="auth-loader-wrap">
      <div className="auth-loader-card">
        <div className="auth-skeleton-line" style={{ height: 20, width: "45%" }} />
        <div className="auth-skeleton-line" style={{ width: "100%" }} />
        <div className="auth-skeleton-line" style={{ width: "70%" }} />
      </div>
    </div>
  );
}