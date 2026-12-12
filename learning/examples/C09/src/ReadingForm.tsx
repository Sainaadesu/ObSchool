import { useState } from 'react';
export function ReadingForm({ heading }: { heading: string }) {
  const [title, setTitle] = useState('');
  const [books, setBooks] = useState<string[]>([]);
  const [error, setError] = useState('');
  return <section>
    <h2>{heading}</h2>
    <form onSubmit={(event) => {
      event.preventDefault();
      if (!title.trim()) { setError('Нэр оруулна уу'); return; }
      setBooks((previous) => [...previous, title.trim()]);
      setTitle('');
      setError('');
    }}>
      <label htmlFor="reading-title">Номын нэр</label>
      <input id="reading-title" value={title} maxLength={40}
        onChange={(event) => setTitle(event.target.value)} />
      <button>Нэмэх</button>
    </form>
    {error && <p role="alert">{error}</p>}
    {books.length ? <ul>{books.map((book, index) => <li key={index}>{book}</li>)}</ul> : <p>Ном алга</p>}
  </section>;
}
