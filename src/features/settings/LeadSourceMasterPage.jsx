import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Edit3, Eye, Plus, Trash2, X } from 'lucide-react';
import { leadSourcesApi } from '../../api/leadSourcesApi.js';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';

const EMPTY = { name: '', description: '', active: true, displayOrder: 0 };

export function LeadSourceMasterPage() {
  const client = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const query = useQuery({
    queryKey: ['lead-source-master', 'all'],
    queryFn: () => leadSourcesApi.list(true),
  });
  const refresh = () => Promise.all([
    client.invalidateQueries({ queryKey: ['lead-source-master'] }),
    client.invalidateQueries({ queryKey: ['lead-options'] }),
  ]);
  const closeEditor = () => {
    setOpen(false);
    setEditing(null);
    setForm(EMPTY);
    setError('');
  };
  const showEditor = (item = null) => {
    setEditing(item);
    setForm(item ? {
      name: item.name,
      description: item.description || '',
      active: item.active,
      displayOrder: item.displayOrder,
    } : EMPTY);
    setError('');
    setOpen(true);
  };
  const save = useMutation({
    mutationFn: () => editing ? leadSourcesApi.update(editing.id, form) : leadSourcesApi.create(form),
    onSuccess: async () => { await refresh(); closeEditor(); },
    onError: (caught) => setError(caught.response?.data?.message || 'Unable to save Lead Source.'),
  });
  const remove = useMutation({
    mutationFn: leadSourcesApi.remove,
    onSuccess: async () => { await refresh(); setDeleting(null); },
    onError: (caught) => { setDeleting(null); setError(caught.response?.data?.message || 'Unable to remove Lead Source.'); },
  });
  const rows = query.data || [];

  return <section className="space-y-5 text-[#06134a]">
    <div className="flex flex-wrap justify-between gap-4">
      <div>
        <Link to="/settings" className="text-sm font-black">‹ Settings</Link>
        <h1 className="mt-3 text-3xl font-black">Lead Source Master</h1>
        <p className="mt-1 text-sm font-semibold text-slate-500">Manage the lead sources used across Leads, Contacts, Companies, filters and reports.</p>
      </div>
      <button onClick={() => showEditor()} className="inline-flex h-10 items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-black text-white">
        <Plus className="h-4 w-4" /> Add Lead Source
      </button>
    </div>

    {error && !open && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>
          {['Lead Source', 'Description', 'Order', 'Status', 'Used By', 'Actions'].map((label) => <th key={label} className="px-4 py-3">{label}</th>)}
        </tr></thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((item) => <tr key={item.id} className="hover:bg-slate-50">
            <td className="px-4 py-3 font-black">{item.name}</td>
            <td className="max-w-md px-4 py-3 text-slate-600">{item.description || '—'}</td>
            <td className="px-4 py-3">{item.displayOrder}</td>
            <td className="px-4 py-3"><span className={`rounded px-2 py-1 text-xs font-black ${item.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{item.active ? 'Active' : 'Inactive'}</span></td>
            <td className="px-4 py-3">{item.usageCount} records</td>
            <td className="px-4 py-3"><div className="flex gap-2">
              <button aria-label={`View ${item.name}`} onClick={() => setViewing(item)} className="grid h-8 w-8 place-items-center rounded border border-slate-200"><Eye className="h-4 w-4" /></button>
              <button aria-label={`Edit ${item.name}`} onClick={() => showEditor(item)} className="grid h-8 w-8 place-items-center rounded border border-slate-200"><Edit3 className="h-4 w-4" /></button>
              <button aria-label={`Delete ${item.name}`} onClick={() => setDeleting(item)} className="grid h-8 w-8 place-items-center rounded border border-red-200 text-red-600"><Trash2 className="h-4 w-4" /></button>
            </div></td>
          </tr>)}
          {!query.isLoading && !rows.length && <tr><td colSpan="6" className="px-4 py-14 text-center font-semibold text-slate-400">No Lead Sources configured.</td></tr>}
          {query.isLoading && <tr><td colSpan="6" className="px-4 py-14 text-center font-semibold text-slate-400">Loading Lead Sources…</td></tr>}
        </tbody>
      </table>
    </div>

    {open && <div className="fixed inset-0 z-50 grid place-items-center bg-[#06134a]/60 p-4"><form onSubmit={(event) => { event.preventDefault(); if (!form.name.trim()) return setError('Name is required.'); save.mutate(); }} className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-2xl">
      <div className="flex items-center justify-between border-b p-5"><h2 className="text-xl font-black">{editing ? 'Edit' : 'Add'} Lead Source</h2><button type="button" onClick={closeEditor}><X /></button></div>
      <div className="space-y-4 p-5">
        {error && <p className="rounded bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}
        <label className="block text-sm font-bold">Name *<input maxLength="80" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
        <label className="block text-sm font-bold">Description<textarea maxLength="500" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="mt-2 min-h-24 w-full rounded-lg border border-slate-200 p-3" /></label>
        <label className="block text-sm font-bold">Display Order<input min="0" type="number" value={form.displayOrder} onChange={(event) => setForm({ ...form, displayOrder: Number(event.target.value) })} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
        <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} /> Active</label>
      </div>
      <div className="flex justify-end gap-3 border-t p-4"><button type="button" onClick={closeEditor} className="h-10 rounded-lg border px-5 font-black">Cancel</button><button disabled={save.isPending} className="h-10 rounded-lg bg-red-600 px-5 font-black text-white disabled:opacity-60">{save.isPending ? 'Saving…' : 'Save'}</button></div>
    </form></div>}

    {viewing && <div className="fixed inset-0 z-50 grid place-items-center bg-[#06134a]/60 p-4"><div className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-2xl">
      <div className="flex items-center justify-between border-b p-5"><h2 className="text-xl font-black">Lead Source Details</h2><button onClick={() => setViewing(null)}><X /></button></div>
      <dl className="grid grid-cols-[140px_1fr] gap-x-4 gap-y-4 p-5 text-sm"><dt className="font-bold text-slate-500">Name</dt><dd className="font-black">{viewing.name}</dd><dt className="font-bold text-slate-500">Description</dt><dd>{viewing.description || '—'}</dd><dt className="font-bold text-slate-500">Display Order</dt><dd>{viewing.displayOrder}</dd><dt className="font-bold text-slate-500">Status</dt><dd>{viewing.active ? 'Active' : 'Inactive'}</dd><dt className="font-bold text-slate-500">Usage</dt><dd>{viewing.usageCount} records</dd></dl>
      <div className="flex justify-end gap-3 border-t p-4"><button onClick={() => setViewing(null)} className="h-10 rounded-lg border px-5 font-black">Close</button><button onClick={() => { const item = viewing; setViewing(null); showEditor(item); }} className="h-10 rounded-lg bg-red-600 px-5 font-black text-white">Edit</button></div>
    </div></div>}

    <ConfirmDialog open={Boolean(deleting)} title="Remove Lead Source?" message={deleting?.usageCount ? `'${deleting.name}' is used by ${deleting.usageCount} records. It will be made inactive and preserved on existing records.` : `Remove '${deleting?.name || 'this Lead Source'}'?`} confirmLabel={deleting?.usageCount ? 'Make Inactive' : 'Remove'} onCancel={() => setDeleting(null)} onConfirm={() => remove.mutate(deleting.id)} />
  </section>;
}
