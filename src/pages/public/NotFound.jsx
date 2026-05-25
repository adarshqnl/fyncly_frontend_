import { useNavigate } from "react-router-dom";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <section
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background: "linear-gradient(135deg, #0a0a0a 0%, #111827 50%, #0a0a0a 100%)",
      }}
    >
      {/* Ambient glow blobs */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          overflow: "hidden",
          zIndex: 0,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "15%",
            left: "10%",
            width: 480,
            height: 480,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(23,99,255,0.18) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "10%",
            right: "8%",
            width: 360,
            height: 360,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(109,76,255,0.14) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />
      </div>

      <div className="relative z-10 text-center max-w-lg w-full">
        {/* Big 404 */}
        <div
          style={{
            fontSize: "clamp(100px, 22vw, 180px)",
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: "-0.05em",
            background: "linear-gradient(135deg, #1763ff 0%, #6d4cff 60%, #a855f7 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            marginBottom: 8,
            userSelect: "none",
          }}
        >
          404
        </div>

        {/* Divider line */}
        <div
          style={{
            width: 64,
            height: 3,
            background: "linear-gradient(90deg, #1763ff, #6d4cff)",
            borderRadius: 99,
            margin: "0 auto 28px",
          }}
        />

        <h1
          style={{
            fontSize: "clamp(22px, 4vw, 30px)",
            fontWeight: 700,
            color: "#f0f0f0",
            marginBottom: 12,
            letterSpacing: "-0.02em",
          }}
        >
          Page Not Found
        </h1>
        <p
          style={{
            fontSize: 15,
            color: "#8a8a8a",
            lineHeight: 1.7,
            marginBottom: 40,
          }}
        >
          The page you're looking for doesn't exist or has been moved.
          <br />
          Let's get you back on track.
        </p>

        {/* Buttons */}
        <div
          style={{
            display: "flex",
            gap: 12,
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={() => navigate(-1)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              height: 48,
              paddingInline: 22,
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.06)",
              color: "#ccc",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
              transition: "background 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.12)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.06)")}
          >
            <ArrowLeft size={16} />
            Go Back
          </button>

          <button
            onClick={() => navigate("/")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              height: 48,
              paddingInline: 24,
              borderRadius: 999,
              background: "linear-gradient(135deg, #1763ff, #6d4cff)",
              color: "#fff",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              border: "none",
              boxShadow: "0 0 28px rgba(23,99,255,0.35)",
              transition: "opacity 0.2s, transform 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = "0.9";
              e.currentTarget.style.transform = "scale(1.02)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = "1";
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            <Home size={16} />
            Back to Home
          </button>
        </div>

        {/* Footer hint */}
        <p style={{ marginTop: 40, fontSize: 12, color: "#444" }}>
          Fyncly · If you need help, contact{" "}
          <a href="/contact" style={{ color: "#1763ff", textDecoration: "none" }}>
            support
          </a>
        </p>
      </div>
    </section>
  );
}
