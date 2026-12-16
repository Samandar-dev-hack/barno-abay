import { ImageResponse } from "next/og";

export const alt = "Abays by Barno — abayalar dunyosi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "80px",
        background: "#FBF8F3",
        color: "#1A1714",
      }}
    >
      <div style={{ fontSize: 28, letterSpacing: 8, color: "#6B625A" }}>ABAYALAR DUNYOSI · DUBAY</div>
      <div style={{ fontSize: 110, marginTop: 24, fontFamily: "serif" }}>Abays by Barno</div>
      <div style={{ fontSize: 36, marginTop: 24, color: "#8A6A3A" }}>
        Saytdan buyurtma bering — O&apos;zbekiston bo&apos;ylab yetkazamiz
      </div>
      <div style={{ display: "flex", marginTop: 60, height: 4, width: 420, background: "#B08D57", borderRadius: 4 }} />
    </div>,
    size,
  );
}
