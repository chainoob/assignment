import { google } from "googleapis";
import { Person } from "../types/Person";

// Local development fallback mock data with computed IDs
export const mockPeople: Person[] = [
  { id: "1", name: "Elon Musk", company: "Tesla / SpaceX", country: "USA", netWorth: 250000000000 },
  { id: "2", name: "Bernard Arnault", company: "LVMH", country: "France", netWorth: 211000000000 },
  { id: "3", name: "Jeff Bezos", company: "Amazon", country: "USA", netWorth: 190000000000 },
  { id: "4", name: "Mark Zuckerberg", company: "Meta", country: "USA", netWorth: 170000000000 },
  { id: "5", name: "Bill Gates", company: "Microsoft", country: "USA", netWorth: 130000000000 },
  { id: "6", name: "Steve Ballmer", company: "Microsoft", country: "USA", netWorth: 125000000000 },
  { id: "7", name: "Larry Page", company: "Google", country: "USA", netWorth: 125000000000 },
  { id: "8", name: "Sergey Brin", company: "Google", country: "USA", netWorth: 120000000000 },
  { id: "9", name: "Warren Buffett", company: "Berkshire Hathaway", country: "USA", netWorth: 120000000000 },
  { id: "10", name: "Larry Ellison", company: "Oracle", country: "USA", netWorth: 110000000000 },
  { id: "11", name: "Mukesh Ambani", company: "Reliance Industries", country: "India", netWorth: 116000000000 },
  { id: "12", name: "Carlos Slim Helu", company: "Telecom", country: "Mexico", netWorth: 102000000000 },
  { id: "13", name: "Michael Bloomberg", company: "Bloomberg", country: "USA", netWorth: 106000000000 },
  { id: "14", name: "Amancio Ortega", company: "Zara", country: "Spain", netWorth: 103000000000 },
  { id: "15", name: "Francoise Bettencourt Meyers", company: "L'Oreal", country: "France", netWorth: 99500000000 },
  { id: "16", name: "Jim Walton", company: "Walmart", country: "USA", netWorth: 78400000000 },
  { id: "17", name: "Rob Walton", company: "Walmart", country: "USA", netWorth: 77400000000 },
  { id: "18", name: "Alice Walton", company: "Walmart", country: "USA", netWorth: 72300000000 },
  { id: "19", name: "David Thomson", company: "Media", country: "Canada", netWorth: 67800000000 },
  { id: "20", name: "Gautam Adani", company: "Infrastructure", country: "India", netWorth: 84000000000 }
];

export async function fetchSheetData(): Promise<Person[]> {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;

  if (!email || !privateKey || !spreadsheetId) {
    console.warn("GCP credentials or Sheet ID missing. Falling back to local mock dataset.");
    return mockPeople;
  }

  try {
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: email,
        private_key: privateKey,
      },
      scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
    });

    const sheets = google.sheets({ version: "v4", auth });
    
    console.log(`Executing Google Sheets API fetch on spreadsheet: ${spreadsheetId}...`);
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: spreadsheetId,
      range: "'Data Template'!A2:F",
    });

    const rows = response.data.values;
    if (!rows || rows.length === 0) {
      console.warn("Google Sheet returned empty dataset. Falling back to mock dataset.");
      return mockPeople;
    }

    const validatedPeople: Person[] = [];

    rows.forEach((row, index) => {
      const name = row[0]?.toString().trim() || "";
      const photoRaw = row[1]?.toString().trim();
      const photo = photoRaw && (photoRaw.startsWith("http://") || photoRaw.startsWith("https://") || photoRaw.startsWith("data:")) ? photoRaw : undefined;
      const company = row[4]?.toString().trim() || "";
      const country = row[3]?.toString().trim() || "";
      const rawNetWorth = row[5];

      if (!name) {
        console.error(`Structural parsing error: Row ${index + 2} lacks 'name' field. Dropping row.`);
        return;
      }

      // Validate netWorth is numeric
      let netWorth = NaN;
      if (rawNetWorth !== undefined && rawNetWorth !== null) {
        const cleanedStr = rawNetWorth.toString().replace(/[\$,\s]/g, "");
        netWorth = Number(cleanedStr);
      }

      if (isNaN(netWorth)) {
        console.error(`Structural parsing error: Row ${index + 2} has non-numeric/missing netWorth. Dropping row.`);
        return;
      }

      validatedPeople.push({
        id: `person-${index}-${name.replace(/\s+/g, "-").toLowerCase()}`,
        name,
        company,
        country,
        netWorth,
        photo
      });
    });

    console.log(`Successfully parsed ${validatedPeople.length} valid rows from Google Sheet.`);
    return validatedPeople;
  } catch (error: any) {
    console.error("Failed to fetch sheet data from Google API:", error.message);
    console.log("Activating fallback to default mock dataset.");
    return mockPeople;
  }
}
