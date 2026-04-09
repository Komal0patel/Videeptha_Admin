/**
 * authFetch - A drop-in wrapper for fetch() that automatically attaches
 * the JWT Bearer token from localStorage to all requests.
 * Use this instead of raw fetch() in admin pages for any mutating requests.
 */
export async function authFetch(url: string, options: RequestInit = {}): Promise<Response> {
    const token = localStorage.getItem('token');
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string> || {}),
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    return fetch(url, { ...options, headers });
}
