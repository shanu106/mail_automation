import { google } from "googleapis";

export async function getSheetData(sheetId, range) {
  const auth = new google.auth.GoogleAuth({
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });
  const sheets = google.sheets({ version: "v4", auth });
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range,
    });

      console.log("sheetId",sheetId);

  const rows = response.data.values;
  const headers = rows[0];
  const data = rows.slice(1).map((r) =>
    headers.reduce((obj, key, i) => ({ ...obj, [key]: r[i] }), {})
  );
  return data;
  } catch (error) {
    console.error("Error fetching sheet data:", error);
  }
  
  
}