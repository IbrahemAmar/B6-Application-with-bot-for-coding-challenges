const API_URL = 'https://b6-application-with-bot-for-coding.onrender.com';
const TOKEN_KEY = 'codingBotToken';

export const SESSION_EXPIRED = 'codebot:session-expired';

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const saveToken = (token) => sessionStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY);

// fetch() for our backend. Adds the login token, which is how the server knows who is asking.
export const apiFetch = async (path, options = {}) => {
  const token = getToken();
  const headers = { ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });

  // The token is missing or expired: App listens for this and returns to the sign-in page.
  if (response.status === 401) window.dispatchEvent(new Event(SESSION_EXPIRED));
  return response;
};
