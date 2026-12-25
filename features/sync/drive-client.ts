const FILE_NAME = 'notepad-data.json';
const API_URL = 'https://www.googleapis.com/drive/v3/files';
const UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files';

export type TokenGetter = (forceRefresh?: boolean) => Promise<string>;

export class DriveError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'DriveError';
    this.status = status;
  }
}

// One automatic retry with a freshly refreshed token if Drive answers 401.
const driveFetch = async (getToken: TokenGetter, url: string, init: RequestInit = {}) => {
  for (const forceRefresh of [false, true]) {
    const token = await getToken(forceRefresh);
    const response = await fetch(url, {
      ...init,
      headers: { ...(init.headers as Record<string, string>), Authorization: `Bearer ${token}` },
    });

    if (response.status === 401 && !forceRefresh) {
      continue;
    }
    if (response.status === 401) {
      // The token was just refreshed successfully, so this is not an expired session. Keep the
      // user signed in; a real revocation shows up as invalid_grant on the next refresh.
      throw new DriveError(401, 'Google Drive rejected the request (401). It will try again.');
    }
    if (!response.ok) {
      throw new DriveError(response.status, `Google Drive request failed (${response.status}).`);
    }
    return response;
  }
  throw new DriveError(401, 'Google Drive rejected the request (401). It will try again.');
};

export async function findSyncFile(getToken: TokenGetter): Promise<string | null> {
  const query = encodeURIComponent(`name='${FILE_NAME}' and trashed=false`);
  const response = await driveFetch(
    getToken,
    `${API_URL}?spaces=appDataFolder&q=${query}&orderBy=createdTime&pageSize=1&fields=files(id)`,
  );
  const body = (await response.json()) as { files?: { id: string }[] };
  return body.files?.[0]?.id ?? null;
}

export async function downloadSyncFile(getToken: TokenGetter, fileId: string): Promise<unknown> {
  const response = await driveFetch(getToken, `${API_URL}/${fileId}?alt=media`);
  return response.json();
}

export async function createSyncFile(getToken: TokenGetter, payload: unknown): Promise<void> {
  const boundary = `notepad-${Date.now().toString(36)}`;
  const metadata = { name: FILE_NAME, parents: ['appDataFolder'], mimeType: 'application/json' };
  const body =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(payload)}\r\n` +
    `--${boundary}--`;

  await driveFetch(getToken, `${UPLOAD_URL}?uploadType=multipart&fields=id`, {
    method: 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body,
  });
}

export async function updateSyncFile(
  getToken: TokenGetter,
  fileId: string,
  payload: unknown,
): Promise<void> {
  await driveFetch(getToken, `${UPLOAD_URL}/${fileId}?uploadType=media&fields=id`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
