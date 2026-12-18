// The Firebase web API key identifies this public app. Firestore rules control access.
const projectId = "supragna-fest-261218";
const apiKey = "AIzaSyDnozhpDY7n_Leoc50DPMnwNmPXGUNj-Ac";
const database = `projects/${projectId}/databases/(default)`;
let visit: Promise<number | null> | undefined;

/** Count one visit per document load, including when React mounts twice in development. */
export function recordVisit(): Promise<number | null> {
  if (!visit) {
    const name = `${database}/documents/siteCounters/home`;
    visit = fetch(`https://firestore.googleapis.com/v1/${database}/documents:commit?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        writes: [{
          update: { name, fields: {} },
          updateMask: { fieldPaths: [] },
          updateTransforms: [{ fieldPath: 'count', increment: { integerValue: '1' } }],
        }],
      }),
    }).then(async response => {
      if (!response.ok) return null;
      const result = await response.json() as { writeResults?: { transformResults?: { integerValue?: string }[] }[] };
      const count = Number(result.writeResults?.[0]?.transformResults?.[0]?.integerValue);
      return Number.isSafeInteger(count) && count >= 0 ? count : null;
    }).catch(() => null);
  }
  return visit;
}

/** Read the latest count without recording another visit. */
export async function readVisitCount(): Promise<number | null> {
  const initial = await recordVisit();
  try {
    const response = await fetch(`https://firestore.googleapis.com/v1/${database}/documents/siteCounters/home?key=${encodeURIComponent(apiKey)}`);
    if (!response.ok) return initial;
    const result = await response.json() as { fields?: { count?: { integerValue?: string } } };
    const count = Number(result.fields?.count?.integerValue);
    return Number.isSafeInteger(count) && count >= 0 ? count : initial;
  } catch {
    return initial;
  }
}
