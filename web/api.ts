export const LABELS: Record<string, string> = {
  RECEIVED: 'Received',
  DOCS_CHECKED: 'Documents checked',
  SUBMITTED: 'Submitted',
  ISSUED: 'Issued',
  DELIVERED: 'Delivered',
  ON_HOLD: 'On hold',
  LATE: 'Late',
  AT_RISK: 'At risk',
  ON_TRACK: 'On track',
  POLICE_CERT: 'Police certificate',
  APOSTILLE: 'Apostille',
  FINGERPRINT: 'Fingerprinting',
};

/** Calls the API. Sends a POST if there is a body. Throws the server's message if it fails. */
export async function api(path: string, body?: object) {
  const response = await fetch(
    path,
    body && {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data;
}