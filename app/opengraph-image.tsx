import { ImageResponse } from "next/og";
import { BracesMark } from "@/components/brand/og-mark";
import { site } from "@/lib/site";

export const alt = `${site.name}: ${site.tagline} Hands-on labs built from real bugs, starting with React Interview Labs.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const topics = ["State & batching", "Keys & lists", "Effects & cleanup", "Async races"];

/** The link preview card for social sites and chat apps. */
export default function OpengraphImage() {
  const host = new URL(site.url).host;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "64px 72px",
          color: "#ffffff",
          backgroundColor: "#09090b",
          backgroundImage:
            "radial-gradient(circle at 50% -20%, rgba(140, 100, 255, 0.45), transparent 60%), radial-gradient(circle at 10% 30%, rgba(60, 150, 220, 0.16), transparent 40%)",
        }}
      >
        {/* top: logo and beta badge */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <BracesMark size={64} />
            <div style={{ display: "flex", fontSize: 38, fontWeight: 700, letterSpacing: -1.5 }}>
              100<span style={{ color: site.brandColor }}>x</span>
              <span style={{ color: "rgba(255,255,255,0.6)", fontWeight: 500 }}>coding</span>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: 999,
              border: "1px solid rgba(157,123,255,0.45)",
              backgroundColor: "rgba(157,123,255,0.14)",
              color: "#d9ccff",
              fontSize: 24,
            }}
          >
            Private beta · Join the waitlist
          </div>
        </div>

        {/* middle: headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 78, fontWeight: 700, lineHeight: 1.05, letterSpacing: -3 }}>
            <span>Become a better developer,</span>
            <span style={{ color: site.brandColor }}>one lab at a time.</span>
          </div>
          <div style={{ display: "flex", fontSize: 29, color: "rgba(255,255,255,0.7)" }}>
            Labs built from real production bugs. First up: React Interview Labs.
          </div>
        </div>

        {/* bottom: topics and URL */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 12 }}>
            {topics.map((t) => (
              <div
                key={t}
                style={{
                  display: "flex",
                  padding: "8px 16px",
                  borderRadius: 10,
                  backgroundColor: "rgba(255,255,255,0.07)",
                  color: "rgba(255,255,255,0.75)",
                  fontSize: 22,
                }}
              >
                {t}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "rgba(255,255,255,0.5)" }}>{host}</div>
        </div>
      </div>
    ),
    size,
  );
}
