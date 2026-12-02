import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

/**
 * High-resolution Apple touch icon displaying a matching burgundy "K" emblem.
 */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(145deg, #A62D54 0%, #8F2345 55%, #681530 100%)",
          borderRadius: "40px",
          border: "4px solid rgba(250, 220, 228, 0.35)",
          color: "#FFFDF9",
          fontSize: 108,
          fontWeight: 700,
          fontFamily: "Georgia, serif",
        }}
      >
        K
      </div>
    ),
    {
      ...size,
    },
  );
}
