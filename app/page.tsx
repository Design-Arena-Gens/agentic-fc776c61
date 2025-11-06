"use client";

import dynamic from "next/dynamic";
import { UIControls } from "@/components/UIControls";

const UniverseCanvas = dynamic(() => import("@/components/UniverseCanvas"), { ssr: false });

export default function Page() {
  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      <UniverseCanvas />
      <div style={{ position: "absolute", top: 0, left: 0, padding: 12, width: 380, pointerEvents: "none" }}>
        <UIControls />
      </div>
    </div>
  );
}
