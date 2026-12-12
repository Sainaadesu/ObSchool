import { useId, useRef, useState, type FormEvent } from 'react';

export function TaskForm({ onSave, initialTitle = '', submitLabel = 'Нэмэх', clearAfterSave = true }: {
  onSave: (title: string) => void; initialTitle?: string; submitLabel?: string; clearAfterSave?: boolean;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(initialTitle);
  const [error, setError] = useState('');
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = title.trim();
    if (cleaned.length < 1 || cleaned.length > 80) {
      setError('Ажлын нэрийг 1–80 тэмдэгтээр бичнэ үү.');
      inputRef.current?.focus();
      return;
    }
    onSave(cleaned);
    setError('');
    setTitle(clearAfterSave ? '' : cleaned);
  }
  return <form onSubmit={submit} noValidate>
    <label htmlFor={id}>Ажлын нэр</label>
    <input id={id} ref={inputRef} value={title} required
      aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}
      onChange={(event) => setTitle(event.target.value)} />
    {error && <p id={`${id}-error`} role="alert">{error}</p>}
    <button type="submit">{submitLabel}</button>
  </form>;
}
