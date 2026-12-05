import { ImageResponse } from "next/og";
import { BracesMark } from "@/components/brand/og-mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon for iOS. A full square: iOS rounds the corners itself. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#1c1c21" }}>
        <BracesMark size={180} tile={false} />
      </div>
    ),
    size,
  );
}
