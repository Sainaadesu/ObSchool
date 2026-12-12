import { ApiError, loadSession, revokeSession, saveColor } from './api';
import type { Color, Preference, Session } from './api';
import type { Dispatch } from 'react';
export type State = {
    session: Session | null;
    input: string;
    color: Color;
    busy: boolean;
    error: string;
    notice: string;
};
export const initial: State = { session: null, input: '', color: 'amber', busy: false, error: '', notice: '' };
type Action = {
    type: 'input';
    value: string;
} | {
    type: 'color';
    value: Color;
} | {
    type: 'start';
} | {
    type: 'connected';
    session: Session;
} | {
    type: 'saved';
    preference: Preference;
} | {
    type: 'failed';
    message: string;
    clear: boolean;
} | {
    type: 'disconnected';
    confirmed: boolean;
};
export function reducer(state: State, action: Action): State {
    switch (action.type) {
        case 'input': return { ...state, input: action.value };
        case 'color': return { ...state, color: action.value };
        case 'start': return { ...state, busy: true, error: '', notice: '', input: '' };
        case 'connected': return { ...state, session: action.session, color: action.session.preference.color, busy: false };
        case 'saved': return { ...state, session: state.session && { ...state.session, preference: action.preference }, busy: false, notice: 'Өнгийг хадгаллаа.' };
        case 'failed': return { ...state, busy: false, error: action.message, session: action.clear ? null : state.session };
        case 'disconnected': return { ...initial, notice: action.confirmed ? 'Түлхүүр сервер дээр хүчингүй болсон.' : '',
            error: action.confirmed ? '' : 'Энэ browser-оос салгалаа. Сервер дээр хүчингүй болгосныг батлаагүй.' };
    }
}
function failure(error: unknown, dispatch: Dispatch<Action>) {
    dispatch({ type: 'failed', message: error instanceof ApiError ? error.message : 'Холбогдож чадсангүй. Дахин оролдоно уу.',
        clear: error instanceof ApiError && error.status === 401 });
}
export async function connect(input: string, dispatch: Dispatch<Action>) {
    const token = input.trim();
    if (!token) {
        dispatch({ type: 'failed', message: 'Түлхүүрээ оруулна уу.', clear: false });
        return;
    }
    dispatch({ type: 'start' });
    try {
        dispatch({ type: 'connected', session: { ...await loadSession(token), token } });
    }
    catch (error: unknown) {
        failure(error, dispatch);
    }
}
export async function save(session: Session, color: Color, dispatch: Dispatch<Action>) {
    dispatch({ type: 'start' });
    try {
        dispatch({ type: 'saved', preference: await saveColor(session.token, session.user.id, color) });
    }
    catch (error: unknown) {
        failure(error, dispatch);
    }
}
export async function disconnect(session: Session, dispatch: Dispatch<Action>) {
    dispatch({ type: 'start' });
    try {
        await revokeSession(session.token);
        dispatch({ type: 'disconnected', confirmed: true });
    }
    catch {
        dispatch({ type: 'disconnected', confirmed: false });
    }
}
