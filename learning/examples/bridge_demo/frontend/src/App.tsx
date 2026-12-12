import { useReducer } from 'react';
import { ColorForm, ConnectForm } from './Forms';
import { connect, disconnect, initial, reducer, save } from './state';
export function App() {
    const [state, dispatch] = useReducer(reducer, initial);
    return <main>
    <p className="eyebrow">Холбож ойлгох жижиг жишээ</p>
    <h1>Миний өнгө</h1>
    <p>Өөрийн өнгийг сонгоод хадгална. Дахин нээхэд түлхүүрээ оруулж хадгалсан өнгөө харна.</p>
    {state.session ? <ColorForm session={state.session} color={state.color} busy={state.busy} change={value => dispatch({ type: 'color', value })} save={() => void save(state.session!, state.color, dispatch)} disconnect={() => void disconnect(state.session!, dispatch)}/> :
            <ConnectForm input={state.input} busy={state.busy} change={value => dispatch({ type: 'input', value })} submit={() => void connect(state.input, dispatch)}/>}
    {state.busy && <p role="status">Хүлээнэ үү…</p>}
    {state.notice && <p role="status">{state.notice}</p>}
    {state.error && <p role="alert">{state.error}</p>}
  </main>;
}
