import React from "react";
import VisualizerWrapper from "../../components/VisualizerWrapper";
import { fetchSheetData } from "../../services/sheetService";
import { Person } from "../../types/Person";

export const metadata = {
  title: "Visualize | 3D Interactive Layout Engine",
  description: "Explore structured data in three-dimensional interactive coordinates.",
};

// Disable static rendering cache to ensure live database data is processed
export const revalidate = 0;

export default async function VisualizePage() {
  // Fetch data on server-side to orchestrate layout context
  let data: Person[] = [];
  try {
    data = await fetchSheetData();
  } catch (error) {
    console.error("VisualizePage: Server-side data fetch failed:", error);
  }

  return (
    <main className="w-full h-screen bg-black">
      <VisualizerWrapper data={data} />
    </main>
  );
}
