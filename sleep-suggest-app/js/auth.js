import { els, setStatus } from "./dom.js";

const CALENDAR_SCOPE = "https://www.googleapis.com/auth/calendar.readonly";

let tokenClient = null;
let accessToken = null;

function getClientId() {
  return window.GOOGLE_CLIENT_ID || "";
}

export function updateSigninAvailability() {
  const clientId = getClientId();
  els.signinBtn.disabled = !clientId;
  if (!clientId) {
    setStatus("サーバー起動時に環境変数 GOOGLE_OAUTH_CLIENT_ID を設定してください。");
  }
}

export function signIn(onSuccess) {
  if (!tokenClient) {
    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: getClientId(),
      scope: CALENDAR_SCOPE,
      callback: (response) => {
        if (response.error) {
          setStatus(`ログインに失敗しました: ${response.error}`);
          return;
        }
        accessToken = response.access_token;
        onSuccess();
      },
    });
  }
  tokenClient.requestAccessToken({ prompt: "consent" });
}

export function authFetch(url) {
  return fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
}
