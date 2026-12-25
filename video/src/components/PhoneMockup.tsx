import React from "react";
import { Wifi, BatteryFull, Signal } from "lucide-react";
import { COLORS, fontFamily, SHADOWS } from "../../config/theme";

interface PhoneMockupProps {
  width?: number;
  height?: number;
  timeText?: string;
  darkStatusBar?: boolean;
  screenBackground?: string;
  screenBackdrop?: React.ReactNode;
  overlay?: React.ReactNode;
  children: React.ReactNode;
}

export const PhoneMockup: React.FC<PhoneMockupProps> = ({
  width = 460,
  height = 790,
  timeText = "07:42",
  darkStatusBar = false,
  screenBackground = "#F8FAFC",
  screenBackdrop,
  overlay,
  children,
}) => {
  const statusColor = darkStatusBar ? "#FFFFFF" : COLORS.ink;

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 54,
        padding: 12,
        backgroundColor: "#0B1226",
        boxShadow: SHADOWS.phone,
        border: "1.5px solid #2A354D",
        boxSizing: "border-box",
        position: "relative",
        fontFamily,
        overflow: "visible",
      }}
    >
      {/* Clipped screen viewport */}
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 43,
          background: screenBackground,
          overflow: "hidden",
          position: "relative",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Optional full-screen cross-fading backdrop behind status bar & home indicator */}
        {screenBackdrop}

        {/* Status bar + Dynamic island */}
        <div
          style={{
            height: 48,
            padding: "11px 28px 0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
            zIndex: 10,
            flexShrink: 0,
            color: statusColor,
          }}
        >
          <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.01em" }}>
            {timeText}
          </span>
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 11,
              transform: "translateX(-50%)",
              width: 106,
              height: 26,
              borderRadius: 99,
              backgroundColor: "#020617",
            }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Signal size={14} strokeWidth={2.5} />
            <Wifi size={14} strokeWidth={2.5} />
            <BatteryFull size={16} strokeWidth={2.2} />
          </div>
        </div>

        {/* Screen body */}
        <div
          style={{
            flex: 1,
            position: "relative",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {children}
        </div>

        {/* Home indicator */}
        <div
          style={{
            height: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 120,
              height: 4.5,
              borderRadius: 99,
              backgroundColor: darkStatusBar
                ? "rgba(255,255,255,0.45)"
                : "rgba(11,18,38,0.22)",
            }}
          />
        </div>
      </div>

      {/* Unclipped pop-out overlay layer (Proposal cover / Page 2 layering style) */}
      {overlay && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            zIndex: 20,
            overflow: "visible",
          }}
        >
          {overlay}
        </div>
      )}
    </div>
  );
};
