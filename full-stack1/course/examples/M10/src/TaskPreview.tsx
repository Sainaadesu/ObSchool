import { useId, useState, type FormEvent } from "react";
import { normalizeQuery, taskLabel, type Task } from "./logic";
export type { Task } from "./logic";
type View = { status: "idle" | "loading" } | { status: "error" } |
  { status: "success"; tasks: readonly Task[] };

export function TaskPreview({ load }: { load: (query: string) => Promise<readonly Task[]> }) {
  const inputId = useId();
  const [query, setQuery] = useState("");
  const [formError, setFormError] = useState("");
  const [view, setView] = useState<View>({ status: "idle" });
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (view.status === "loading") return;
    const clean = normalizeQuery(query);
    if (clean === "") {
      setFormError("Хайх нэрээ бичнэ үү.");
      setView({ status: "idle" });
      return;
    }
    setFormError("");
    setView({ status: "loading" });
    try { setView({ status: "success", tasks: await load(clean) }); }
    catch { setView({ status: "error" }); }
  }
  return <section>
    <form aria-label="Ажлын хайлт" onSubmit={submit}>
      <label htmlFor={inputId}>Ажлын нэр</label>
      <input id={inputId} value={query} maxLength={80}
        onChange={(event) => setQuery(event.target.value)} />
      <button type="submit" disabled={view.status === "loading"}>Хайх</button>
      {formError && <p role="alert">{formError}</p>}
    </form>
    {view.status === "loading" && <p role="status">Уншиж байна…</p>}
    {view.status === "error" && <p role="alert">Хайлтыг уншиж чадсангүй.</p>}
    {view.status === "success" && (view.tasks.length === 0
      ? <p role="status">Илэрц алга.</p>
      : <ul>{view.tasks.map((task) => <li key={task.id}>{taskLabel(task)}</li>)}</ul>)}
  </section>;
}
