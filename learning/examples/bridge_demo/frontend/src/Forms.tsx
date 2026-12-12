import type { FormEvent } from 'react';
import { COLORS } from './api';
import type { Color, Session } from './api';
type ConnectProps = {
    input: string;
    busy: boolean;
    change: (value: string) => void;
    submit: () => void;
};
export function ConnectForm({ input, busy, change, submit }: ConnectProps) {
    function submitted(event: FormEvent) { event.preventDefault(); submit(); }
    return <form onSubmit={submitted}>
    <label htmlFor="token">Туршилтын түлхүүр</label>
    <input id="token" name="token" type="password" autoComplete="off" spellCheck={false} maxLength={256} value={input} onChange={event => change(event.target.value)} disabled={busy}/>
    <button disabled={busy}>Холбогдох</button>
  </form>;
}
type ColorProps = {
    session: Session;
    color: Color;
    busy: boolean;
    change: (color: Color) => void;
    save: () => void;
    disconnect: () => void;
};
export function ColorForm({ session, color, busy, change, save, disconnect }: ColorProps) {
    function submitted(event: FormEvent) { event.preventDefault(); save(); }
    return <section aria-label="Миний тохиргоо">
    <p className="name">{session.user.label}</p>
    <p data-color={session.preference.color}>Хадгалсан өнгө: {COLORS[session.preference.color]}</p>
    <form onSubmit={submitted}>
      <label htmlFor="color">Өнгө</label>
      <select id="color" value={color} onChange={event => change(event.target.value as Color)} disabled={busy}>
        {Object.entries(COLORS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      <button disabled={busy}>Хадгалах</button>
    </form>
    <button type="button" disabled={busy} onClick={disconnect}>Салах</button>
  </section>;
}
