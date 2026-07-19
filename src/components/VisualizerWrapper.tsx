"use client";

import React from "react";
import dynamic from "next/dynamic";

const Visualizer = dynamic(() => import("./Visualizer"), {
  ssr: false,
});

export default function VisualizerWrapper({ data }: { data: any[] }) {
  return <Visualizer data={data} />;
}
