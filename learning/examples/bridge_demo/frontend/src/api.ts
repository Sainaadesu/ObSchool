export const COLORS = { amber: 'Хув', blue: 'Цэнхэр', green: 'Ногоон' } as const;
export type Color = keyof typeof COLORS;
export type User = {
    id: string;
    label: string;
};
export type Preference = {
    owner_id: string;
    color: Color;
};
export type Session = {
    token: string;
    user: User;
    preference: Preference;
};
export class ApiError extends Error {
    constructor(readonly status: number) {
        super(status === 401 ? 'Түлхүүр хүчингүй эсвэл хугацаа дууссан.' : 'Хүсэлт амжилтгүй. Дахин оролдоно уу.');
    }
}
function object(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function text(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0 && value.length <= 80;
}
function preference(value: unknown, owner: string): Preference {
    if (!object(value) || value.owner_id !== owner || typeof value.color !== 'string' || !['amber', 'blue', 'green'].includes(value.color)) {
        throw new Error('Буруу тохиргоо');
    }
    return { owner_id: owner, color: value.color as Color };
}
async function request(path: string, token: string, method = 'GET', body?: string): Promise<Response> {
    const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
    if (body !== undefined)
        headers['Content-Type'] = 'application/json';
    const response = await fetch(path, { method, headers, body, credentials: 'omit', cache: 'no-store' });
    if (!response.ok)
        throw new ApiError(response.status);
    return response;
}
async function unwrap(response: Response): Promise<unknown> {
    const value: unknown = await response.json();
    if (!object(value) || value.success !== true || value.error !== null)
        throw new Error('Буруу хариу');
    return value.data;
}
export async function loadSession(token: string): Promise<{
    user: User;
    preference: Preference;
}> {
    const user = await unwrap(await request('/api/me', token));
    if (!object(user) || !text(user.id) || !text(user.label))
        throw new Error('Буруу хэрэглэгч');
    const saved = await unwrap(await request(`/api/preferences/${encodeURIComponent(user.id)}`, token));
    return { user: { id: user.id, label: user.label }, preference: preference(saved, user.id) };
}
export async function saveColor(token: string, owner: string, color: string): Promise<Preference> {
    const saved = await unwrap(await request('/api/preferences/me', token, 'PUT', JSON.stringify({ color })));
    return preference(saved, owner);
}
export async function revokeSession(token: string): Promise<void> {
    const response = await request('/api/session', token, 'DELETE');
    if (response.status !== 204)
        throw new Error('Буруу салах хариу');
}
