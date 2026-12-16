import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';

const contactFields = [
  ['name', 'Name', 'text'], ['email', 'Email ID', 'email'], ['mobile', 'Mobile', 'tel'],
  ['designation', 'Designation', 'text'], ['department', 'Department', 'text'], ['city', 'City', 'text'],
];

export function ContactPeople({ contacts, canEdit, onAdd }) {
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const save = useMutation({
    mutationFn: onAdd,
    onSuccess: () => { setDraft(null); },
    onError: (exception) => setError(exception.response?.data?.message || 'Could not save the contact. Please try again.'),
  });
  return <>
    {contacts.length ? <div className="grid gap-3 sm:grid-cols-2">
      {contacts.map((contact, index) => <article key={contact.id??index} className="rounded-lg border border-slate-200 p-4">
        <h3 className="font-black">{contact.name}</h3>
        <dl className="mt-2 space-y-1 text-sm">{contactFields.slice(1).map(([key, label]) => <div key={key} className="break-words"><dt className="inline font-bold">{label}: </dt><dd className="inline">{contact[key] || '—'}</dd></div>)}</dl>
      </article>)}
    </div> : <p className="text-sm text-slate-500">No additional contacts yet.</p>}
    {canEdit && !draft && <button type="button" className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white" onClick={() => { setError(''); setDraft({}); }}>Add Contact</button>}
    {canEdit && draft && <form className="mt-4 space-y-3" onSubmit={(event) => {
      event.preventDefault();
      const contact = Object.fromEntries(contactFields.map(([key]) => [key, (draft[key] || '').trim()]));
      if (!contact.name) return setError('Enter a contact name.');
      setError('');
      save.mutate(contact);
    }}>
      <div className="grid gap-3 sm:grid-cols-2">{contactFields.map(([key, label, type]) => <label key={key} className="text-sm font-bold">{label}{key === 'name' && ' *'}
        <input className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" type={type} required={key === 'name'} maxLength={key === 'email' ? 254 : key === 'mobile' ? 40 : 150} value={draft[key] || ''} onChange={(event) => setDraft({ ...draft, [key]: event.target.value })} />
      </label>)}</div>
      {error && <p role="alert" className="text-sm font-bold text-red-700">{error}</p>}
      <div className="flex gap-2"><button type="submit" disabled={save.isPending} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{save.isPending ? 'Saving…' : 'Save Contact'}</button><button type="button" disabled={save.isPending} className="rounded-lg border px-4 py-2 text-sm font-bold" onClick={() => setDraft(null)}>Cancel</button></div>
    </form>}
  </>;
}
