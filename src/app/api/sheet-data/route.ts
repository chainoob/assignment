import { NextResponse } from "next/server";
import { fetchSheetData } from "../../../services/sheetService";

export const revalidate = 300; // 5 minutes cache TTL

export async function GET() {
  try {
    const data = await fetchSheetData();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Unhandled error in /api/sheet-data:", error.message);
    return NextResponse.json(
      { error: "Internal Server Error", details: error.message },
      { status: 500 }
    );
  }
}
