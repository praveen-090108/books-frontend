import { useId, useRef, useState } from 'react';
import { ChevronDown, MoreVertical } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { httpClient } from '../../api/httpClient.js';
import { useAuthStore } from '../../store/authStore.js';
import { hasPermission } from '../../utils/accessControl.js';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';

const field='mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm';
const action='rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-blue-700';
const primary='rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50';
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const message=(e)=>e.response?.data?.message || 'The request could not be completed.';
const showDate=(s)=>s ? String(s).slice(0,10).split('-').reverse().join('-') : '—';
const filtersInitial={search:'',profileType:'',vendorId:'',from:'',to:''};
const root=(id)=>`/leads/${id}`;
const resourceStatusLabels={PROFILE_SUBMITTED:'Profile Submitted',INTERVIEW:'Interview',SELECTED:'Selected',REJECTED:'Rejected'};
const proposalStatusLabels={SUBMITTED:'Submitted',WON:'Won',REJECTED:'Rejected'};

function VendorPicker({ vendors, value, onChange, loading, failed }) {
  const id=useId(), input=useRef(null);
  const [open,setOpen]=useState(false), [query,setQuery]=useState(''), [active,setActive]=useState(-1);
  const selected=vendors.find(v=>String(v.id)===String(value));
  const matches=vendors.filter(v=>v.name.toLowerCase().includes(query.trim().toLowerCase()));
  const close=()=>{setOpen(false);setQuery('');setActive(-1);};
  const choose=vendor=>{onChange(String(vendor.id));close();};
  const move=index=>{
    setActive(index);
    document.getElementById(`${id}-${index}`)?.scrollIntoView({block:'nearest'});
  };
  return <div className="relative text-xs font-bold">
    <label htmlFor={id}>Vendor <span className="text-red-600">*</span></label>
    <div className="relative">
      <input ref={input} id={id} className={`${field} pr-9`} role="combobox" aria-autocomplete="list" aria-required="true"
        aria-expanded={open} aria-controls={open?`${id}-options`:undefined}
        aria-activedescendant={open&&matches[active]?`${id}-${active}`:undefined}
        autoComplete="off" placeholder={open?'Search vendor name':'Select vendor'} value={open?query:selected?.name||''}
        onFocus={()=>setOpen(true)} onClick={()=>setOpen(true)} onBlur={close}
        onChange={event=>{setQuery(event.target.value);setOpen(true);setActive(-1);}}
        onKeyDown={event=>{
          if(event.key==='Escape'&&open){event.preventDefault();event.stopPropagation();close();}
          if(event.key==='ArrowDown'||event.key==='ArrowUp'){
            event.preventDefault();setOpen(true);
            if(matches.length)move(event.key==='ArrowDown'?Math.min(active+1,matches.length-1):active<0?matches.length-1:Math.max(active-1,0));
          }
          if(event.key==='Enter'&&open){event.preventDefault();if(matches[active])choose(matches[active]);}
        }}/>
      <button type="button" tabIndex={-1} aria-label={open?'Close vendor list':'Open vendor list'} className="absolute inset-y-1 right-0 grid w-9 place-items-center text-slate-500"
        onMouseDown={event=>event.preventDefault()} onClick={()=>{if(open)close();else{input.current?.focus();setOpen(true);}}}>
        <ChevronDown className={`h-4 w-4 ${open?'rotate-180':''}`}/>
      </button>
    </div>
    {open&&<div id={`${id}-options`} role="listbox" aria-label="Vendors" className="absolute inset-x-0 z-10 mt-1 max-h-44 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 text-sm shadow-lg">
      {matches.map((vendor,index)=><div key={vendor.id} id={`${id}-${index}`} role="option" aria-selected={vendor===selected}
        className={`cursor-pointer rounded px-3 py-2 font-medium ${index===active||vendor===selected?'bg-blue-50 text-blue-700':'hover:bg-slate-50'}`}
        onMouseDown={event=>event.preventDefault()} onClick={()=>choose(vendor)}>{vendor.name}</div>)}
      {!matches.length&&<div role="status" className="px-3 py-2 font-normal text-slate-500">{loading?'Loading vendors…':failed?'Unable to load vendors.':query?'No matching vendors.':'No active vendors.'}</div>}
    </div>}
  </div>;
}

export function useLeadSubmissions(lead) {
  const user=useAuthStore((state)=>state.user);
  const kind=lead?.leadType==='STAFFING'?'resources':lead?.leadType==='FIXED_COST'?'proposals':null;
  const scope=kind==='resources'?'RESOURCE_SUBMISSIONS':'PROPOSAL_SUBMISSIONS';
  const can=(operation)=>hasPermission(user,`LEAD_${scope}_${operation}`);
  const enabled=Boolean(kind && lead?.id && !lead?.draft && can('VIEW'));
  const summary=useQuery({queryKey:['lead-submission-summary',lead?.id],enabled,queryFn:async()=>(await httpClient.get(`${root(lead.id)}/submission-summary`)).data});
  return {kind, can, enabled, summary, label:kind==='resources'?'Resource Submissions':'Proposal Submissions'};
}

export function LeadSubmissions({ lead, context, onChanged }) {
  const { kind, can, summary }=context;
  const resource=kind==='resources';
  const defaultStatus=resource?'PROFILE_SUBMITTED':'SUBMITTED';
  const statusLabels=resource?resourceStatusLabels:proposalStatusLabels;
  const currentStatus=row=>(resource?row.resource_status:row.proposal_status)||defaultStatus;
  const statusLabel=status=>statusLabels[status]||statusLabels[defaultStatus];
  const url=`${root(lead.id)}/${kind}`;
  const client=useQueryClient();
  const [filters,setFilters]=useState(filtersInitial), [page,setPage]=useState(0);
  const [form,setForm]=useState(null), [file,setFile]=useState(null), [view,setView]=useState(null), [remove,setRemove]=useState(null);
  const [menu,setMenu]=useState(null), [statusForm,setStatusForm]=useState(null), [statusError,setStatusError]=useState('');
  const [error,setError]=useState(''), [notice,setNotice]=useState(''), [busy,setBusy]=useState(false), [progress,setProgress]=useState(null);
  const listing=useQuery({queryKey:['lead-submissions',lead.id,kind,page,filters],queryFn:async()=>(await httpClient.get(url,{params:{...filters,page,size:15}})).data});
  const options=useQuery({queryKey:['lead-submission-options',lead.id],enabled:resource,queryFn:async()=>(await httpClient.get(`${url}/options`)).data});
  const latest=useQuery({queryKey:['lead-submissions',lead.id,kind,'latest'],enabled:!resource&&can('CREATE'),queryFn:async()=>(await httpClient.get(url,{params:{size:1}})).data?.content?.[0]||null});
  const vendors=options.data?.vendors||[], currencies=options.data?.currencies||[];
  const proposalRecipient=latest.data;
  const rows=listing.data?.content||[];
  const latestVersion=summary.data?.latestVersion;
  const vendorName=(id)=>vendors.find((v)=>String(v.id)===String(id))?.name;
  const money=(value,currency)=>value==null?'—':new Intl.NumberFormat('en-IN',{style:'currency',currency:currency||'INR'}).format(value);
  const showForm=(row)=>{
    setFile(null);setError('');
    setForm({id:row?.id,personName:row?.person_name||(!resource?(proposalRecipient?.person_name||lead.primaryContactName||lead.contactName||''):''),email:row?.email||(!resource?(proposalRecipient?.email||lead.contactEmail||''):''),
      mobile:row?.mobile||'',location:row?.location||'',currentCtc:row?.current_ctc??'',expectedCtc:row?.expected_ctc??'',currencyCode:row?.currency_code||options.data?.baseCurrency||'INR',
      profileType:row?.profile_type||'MARKET',vendorId:row?.vendor_id||'',submissionDate:row?.submission_date||today(),title:row?.title||'',remarks:row?.remarks||'',original:row?.file_name});
  };
  const refresh=async()=>{
    await Promise.all([client.invalidateQueries({queryKey:['lead-submissions',lead.id]}),client.invalidateQueries({queryKey:['lead-submission-summary',lead.id]})]);
    onChanged?.();
  };
  const selectFile=(value)=>{
    if(!value)return;
    const extension=value.name.split('.').pop().toLowerCase(), allowed=resource?['pdf','doc','docx']:['pdf','doc','docx','ppt','pptx','xls','xlsx'];
    if(!allowed.includes(extension)||value.size>(resource?10:25)*1024*1024){setError('Choose a supported file within the size limit.');return;}
    setError('');setFile(value);
  };
  const save=async(event)=>{
    event.preventDefault();setError('');
    if(resource&&form.profileType==='VENDOR'&&!form.vendorId){setError('Select a vendor before saving.');return;}
    const payload={...form,vendorId:form.profileType==='VENDOR'?(Number(form.vendorId)||null):null,currentCtc:form.currentCtc===''?null:Number(form.currentCtc),expectedCtc:form.expectedCtc===''?null:Number(form.expectedCtc)};
    delete payload.id;delete payload.original;
    const body=new FormData();
    body.append('submission',new Blob([JSON.stringify(payload)],{type:'application/json'}));
    if(file)body.append('file',file);
    setBusy(true);setProgress(file?0:null);
    try {
      await httpClient.request({url:form.id?`${url}/${form.id}`:url,method:form.id?'put':'post',data:body,onUploadProgress:(e)=>{if(e.total)setProgress(Math.round(100*e.loaded/e.total));}});
      setNotice(resource?(form.id?'Resource details updated successfully.':'Resource submitted successfully.'):(form.id?'Proposal updated successfully.':'Proposal submitted successfully.'));
      setForm(null);setPage(0);await refresh();
    } catch(e){setError(message(e));}finally{setBusy(false);setProgress(null);}
  };
  const deleteRow=async()=>{
    setBusy(true);setError('');
    try{await httpClient.delete(`${url}/${remove.id}`);setRemove(null);setPage(0);setNotice(resource?'Resource deleted successfully.':'Proposal deleted successfully.');await refresh();}
    catch(e){setError(message(e));setRemove(null);}finally{setBusy(false);}
  };
  const download=async(row,preview)=>{
    setError('');
    const tab=preview?window.open('about:blank','_blank'):null;
    if(tab)tab.opener=null;
    try{
      const {data}=await httpClient.get(`${url}/${row.id}/attachment`,{params:{preview},responseType:'blob'});
      const href=URL.createObjectURL(data);
      if(tab && data.type==='application/pdf')tab.location.href=href;
      else{tab?.close();const link=document.createElement('a');link.href=href;link.download=row.file_name;link.click();}
      setTimeout(()=>URL.revokeObjectURL(href),60000);
    }catch(e){tab?.close();setError(message(e));}
  };
  const change=(key,value)=>setForm((previous)=>({...previous,[key]:value,...(key==='profileType'&&value==='MARKET'?{vendorId:''}:{})}));
  const openView=async(row)=>{
    setError('');
    try{setView((await httpClient.get(`${url}/${row.id}`)).data);}
    catch(e){setError(message(e));}
  };
  const saveStatus=async(event)=>{
    event.preventDefault();
    if(!statusForm.remarks.trim()){setStatusError('Enter a remark before saving.');return;}
    setBusy(true);setStatusError('');
    try{
      await httpClient.patch(`${url}/${statusForm.row.id}/status`,{status:statusForm.status,remarks:statusForm.remarks.trim()});
      setStatusForm(null);setNotice(resource?'Resource status updated.':'Proposal status or remark saved.');await refresh();
    }catch(e){setStatusError(message(e));}finally{setBusy(false);}
  };
  const filter=(key,value)=>{setPage(0);setFilters((previous)=>({...previous,[key]:value}));};
  const control=(key,label,type='text',required=false,extra={})=><label className="block text-xs font-bold">{label}<input {...extra} className={field} type={type} required={required} value={form[key]} onChange={(e)=>change(key,e.target.value)}/></label>;
  const submitLabel=resource?'Submit Resource':'Submit Proposal';
  const columns=resource?['#','Candidate','Status','Email ID','Mobile','Location',...(can('VIEW_CTC')?['Current CTC','Expected CTC']:[]),'Profile Type','Vendor','Submission Date','Resume','Submitted By','Actions']:['#','Version','Title','Status','Submission Date','Person Name','Email ID','Attachment','Remarks','Submitted By','Actions'];
  const name=(row)=><button type="button" className="font-bold text-blue-700 hover:underline" onClick={()=>openView(row)}>{row.person_name}</button>;
  const attachment=(row)=>row.file_name?<div className="space-y-1"><span className="break-all">{row.file_name}</span><div className="flex gap-2">
    {/\.pdf$/i.test(row.file_name)&&<button type="button" className={action} onClick={()=>download(row,true)}>Preview</button>}
    <button type="button" className={action} onClick={()=>download(row,false)}>Download</button>
  </div></div>:'—';
  const rowActions=(row)=><button type="button" className={`${action} bg-white text-slate-700`} aria-label={`Actions for ${row.person_name}`} aria-haspopup="menu" aria-expanded={menu?.row.id===row.id} onClick={event=>{
    const rect=event.currentTarget.getBoundingClientRect();
    setMenu({row,top:Math.max(8,Math.min(rect.bottom+4,window.innerHeight-176)),left:Math.max(8,rect.right-160)});
  }}><MoreVertical className="h-4 w-4"/></button>;
  const vendorLabel=(row)=>row.vendor_name||vendorName(row.vendor_id)||'—';
  return <section className="min-w-0 space-y-4 rounded-xl border border-slate-200 bg-white p-4">
    <header className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-base font-black">{context.label} ({summary.data?.total??0})</h2>{can('CREATE')&&<button className={primary} onClick={()=>showForm(null)}>+ {submitLabel}</button>}</header>
    {notice&&<p role="status" className="text-sm font-bold text-emerald-700">{notice}</p>}
    {!form&&error&&<p role="alert" className="text-sm font-bold text-red-700">{error}</p>}
    <div className="flex flex-wrap items-center gap-2">
      <input className="rounded-lg border px-3 py-2 text-sm" aria-label="Search submissions" placeholder={resource?'Name, email or mobile':'Recipient or email'} value={filters.search} onChange={(e)=>filter('search',e.target.value)}/>
      {resource&&<><select aria-label="Profile type" className="rounded-lg border px-3 py-2 text-sm" value={filters.profileType} onChange={(e)=>filter('profileType',e.target.value)}><option value="">All profiles</option><option value="MARKET">Market</option><option value="VENDOR">Vendor</option></select>
      <select aria-label="Filter vendor" className="rounded-lg border px-3 py-2 text-sm" value={filters.vendorId} onChange={(e)=>filter('vendorId',e.target.value)}><option value="">All vendors</option>{vendors.map(v=><option key={v.id} value={v.id}>{v.name}</option>)}</select></>}
      {['from','to'].map(key=><label key={key} className="text-xs font-bold capitalize">{key} <input type="date" className="rounded-lg border px-2 py-2" value={filters[key]} onChange={(e)=>filter(key,e.target.value)}/></label>)}
      <button className={action} onClick={()=>{setFilters(filtersInitial);setPage(0);}}>Reset Filters</button>
    </div>
    {listing.isPending?<p>Loading submissions…</p>:listing.isError?<p role="alert">{message(listing.error)}</p>:!rows.length?<p className="rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-500">{Object.values(filters).some(Boolean)?'No submissions match these filters.':resource?'No resources have been submitted against this lead yet.':'No proposals have been submitted against this lead yet.'}</p>:
    <div className="overflow-x-auto rounded-lg border"><table className="w-full text-left text-xs"><thead className="bg-slate-50"><tr>{columns.map(c=><th className={`whitespace-nowrap px-3 py-3 ${c==='Actions'?'sticky right-0 border-l bg-slate-50':''}`} key={c}>{c}</th>)}</tr></thead><tbody>{rows.map((row,index)=>{
      const values=resource?[name(row),<span className="whitespace-nowrap rounded bg-blue-50 px-2 py-1 font-bold text-blue-700">{statusLabel(row.resource_status)}</span>,row.email,row.mobile,row.location,...(can('VIEW_CTC')?[money(row.current_ctc,row.currency_code),money(row.expected_ctc,row.currency_code)]:[]),<span className="rounded bg-blue-50 px-2 py-1 font-bold text-blue-700">{row.profile_type==='VENDOR'?'Vendor':'Market'}</span>,vendorLabel(row),showDate(row.submission_date),attachment(row),row.created_by,rowActions(row)]:[<span className="whitespace-nowrap">Version {row.version_number}{Number(latestVersion)===row.version_number&&<strong className="ml-1 rounded bg-emerald-50 px-1 text-emerald-700">Latest</strong>}</span>,row.title||'—',<span className="whitespace-nowrap rounded bg-blue-50 px-2 py-1 font-bold text-blue-700">{statusLabel(currentStatus(row))}</span>,showDate(row.submission_date),name(row),row.email,attachment(row),row.remarks||'—',row.created_by,rowActions(row)];
      return <tr key={row.id} className="border-t align-top"><td className="px-3 py-3">{page*15+index+1}</td>{values.map((value,i)=><td className={`px-3 py-3 ${i===values.length-1?'sticky right-0 border-l bg-white':''}`} key={i}>{value}</td>)}</tr>;
    })}</tbody></table></div>}
    <div className="flex items-center justify-end gap-2 text-xs"><button className={action} disabled={!page} onClick={()=>setPage(page-1)}>Previous</button><span>Page {page+1}</span><button className={action} disabled={(page+1)*15>=(listing.data?.totalElements||0)} onClick={()=>setPage(page+1)}>Next</button></div>
    {form&&<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950/50 p-4"><form role="dialog" aria-modal="true" aria-label={submitLabel} onSubmit={save} className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-auto rounded-xl bg-white p-5">
      <h2 className="text-lg font-black">{form.id?(resource?'Edit Candidate':'Edit Proposal'):submitLabel}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {control('personName',resource?'Candidate Name':'Person Name','text',true,{maxLength:180})}{control('email','Email ID','email',true,{maxLength:254})}
        {control('submissionDate','Submission Date','date',true,{max:today()})}
        {resource?<>{control('mobile','Mobile Number (with country code)','tel',true,{placeholder:'+91…'})}{control('location','Candidate Location','text',true,{maxLength:180})}
          {(!form.id||can('VIEW_CTC'))&&<>{control('currentCtc','Current CTC (annual)','number',false,{min:0,step:'0.01'})}{control('expectedCtc','Expected CTC (annual)','number',true,{min:'0.01',step:'0.01'})}
          <label className="text-xs font-bold">Currency<select className={field} value={form.currencyCode} onChange={e=>change('currencyCode',e.target.value)}>{!currencies.some(c=>c.code===form.currencyCode)&&<option>{form.currencyCode}</option>}{currencies.map(c=><option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}</select></label></>}
          <fieldset className="text-xs font-bold"><legend>Profile Type</legend>{['MARKET','VENDOR'].map(type=><label key={type} className="mr-4 inline-flex gap-1 py-2"><input type="radio" name="profile-type" value={type} checked={form.profileType===type} onChange={()=>change('profileType',type)}/>{type==='MARKET'?'Market':'Vendor'}</label>)}</fieldset>
          {form.profileType==='VENDOR'&&<VendorPicker vendors={vendors} value={form.vendorId} onChange={value=>change('vendorId',value)} loading={options.isPending} failed={options.isError}/>}</>:control('title','Proposal Title','text',false,{maxLength:180})}
      </div>
      {options.isError&&<p role="alert" className="text-sm text-red-700">Vendor and currency options could not load.</p>}
      <label className="block text-xs font-bold">Remarks<textarea maxLength={4000} className={field} value={form.remarks} onChange={e=>change('remarks',e.target.value)}/></label>
      <div onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();selectFile(e.dataTransfer.files[0]);}} className="rounded-lg border border-dashed p-3 text-sm"><label>{resource?'Resume (optional)':'Proposal attachment (optional)'} — drop or browse ({resource?10:25} MB max)<input type="file" className="mt-2 block w-full" accept={resource?'.pdf,.doc,.docx':'.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx'} onChange={e=>{selectFile(e.target.files[0]);e.target.value='';}}/></label>
      {file?<p className="mt-2">{file.name} ({Math.ceil(file.size/1024)} KB) <button type="button" className={action} onClick={()=>setFile(null)}>Remove replacement</button></p>:form.id?<p className="mt-2">{form.original||'No attachment on file.'}</p>:null}
      {progress!=null&&<progress aria-label="Upload progress" className="mt-2 w-full" max="100" value={progress}/>}</div>
      {error&&<p role="alert" className="text-sm font-bold text-red-700">{error}</p>}
      <div className="flex justify-end gap-2"><button type="button" className={action} disabled={busy} onClick={()=>{setForm(null);setError('');}}>Cancel</button><button className={primary} disabled={busy}>{busy?'Saving…':'Save'}</button></div>
    </form></div>}
    {view&&<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950/50 p-4"><section role="dialog" aria-modal="true" aria-label="Submission details" className="max-h-[90vh] w-full max-w-xl overflow-auto space-y-3 rounded-xl bg-white p-5"><h2 className="text-lg font-black">{resource?view.person_name:`Proposal version ${view.version_number}`}</h2>
    <dl className="grid gap-2 text-sm sm:grid-cols-2">{Object.entries({'Name':view.person_name,'Email':view.email,'Submission Date':showDate(view.submission_date),...(resource?{'Mobile':view.mobile,'Location':view.location,'Profile Type':view.profile_type,'Vendor':vendorLabel(view),...(can('VIEW_CTC')?{'Current CTC':money(view.current_ctc,view.currency_code),'Expected CTC':money(view.expected_ctc,view.currency_code)}:{})}:{'Title':view.title}),'Remarks':view.remarks,'Submitted By':view.created_by}).map(([label,value])=><div className="break-words" key={label}><dt className="font-bold">{label}</dt><dd>{value||'—'}</dd></div>)}</dl>{attachment(view)}{<div className="space-y-2 border-t pt-3"><h3 className="font-bold">Status history · {statusLabel(currentStatus(view))}</h3>{(view.statusHistory||[]).map(entry=><div key={entry.id} className="rounded border p-2 text-sm"><b>{entry.previous_status===entry.status?statusLabel(entry.status):`${statusLabel(entry.previous_status)} → ${statusLabel(entry.status)}`}</b><p className="text-xs text-slate-600">{showDate(entry.changed_at)} · {entry.changed_by}</p><p className="whitespace-pre-wrap break-words">{entry.remarks}</p></div>)}<p className="text-sm text-slate-600">{statusLabel(defaultStatus)} · {showDate(view.created_at||view.submission_date)}</p></div>}<button className={action} onClick={()=>setView(null)}>Close</button></section></div>}
    {menu&&createPortal(<div className="fixed inset-0 z-[90]" onClick={()=>setMenu(null)} onKeyDown={e=>{if(e.key==='Escape')setMenu(null);}}>
      <div className="fixed w-40 rounded-lg border bg-white p-1 text-sm shadow-xl" style={{left:menu.left,top:menu.top}} role="menu">
        {[
          ['View',()=>openView(menu.row),true],
          ['Edit',()=>showForm(menu.row),can('EDIT')],
          [resource?'Change Status':'Status / Add Remark',()=>{setStatusError('');setStatusForm({row:menu.row,status:resource?'':currentStatus(menu.row),remarks:''});},can('EDIT')],
          ['Delete',()=>setRemove(menu.row),can('DELETE')],
        ].filter(([, ,allowed])=>allowed).map(([label,run],i)=><button key={label} autoFocus={i===0} role="menuitem" type="button" className={`block w-full rounded px-3 py-2 text-left hover:bg-slate-100 ${label==='Delete'?'text-red-700':''}`} onClick={()=>{setMenu(null);run();}}>{label}</button>)}
      </div></div>,document.body)}
    {statusForm&&<div className="fixed inset-0 z-[80] grid place-items-center bg-slate-950/50 p-4"><form role="dialog" aria-modal="true" aria-label={resource?"Change resource status":"Update proposal status or add a remark"} onSubmit={saveStatus} className="w-full max-w-md space-y-4 rounded-xl bg-white p-5">
      <h2 className="text-lg font-black">{resource?'Change Status':'Status / Add Remark'}</h2>
      <p className="text-sm">{statusForm.row.person_name} · {statusLabel(currentStatus(statusForm.row))}</p>
      <label className="block text-xs font-bold">New Status<select required className={field} value={statusForm.status} onChange={event=>setStatusForm({...statusForm,status:event.target.value})}><option value="">Select status</option>{Object.entries(statusLabels).filter(([key])=>!resource||key!==currentStatus(statusForm.row)).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
      <label className="block text-xs font-bold">Remarks<textarea required maxLength={4000} className={field} value={statusForm.remarks} onChange={event=>setStatusForm({...statusForm,remarks:event.target.value})}/></label>
      {statusError&&<p role="alert" className="text-sm text-red-700">{statusError}</p>}
      <div className="flex justify-end gap-2"><button type="button" className={action} disabled={busy} onClick={()=>setStatusForm(null)}>Cancel</button><button className={primary} disabled={busy}>{busy?'Saving…':'Save Status'}</button></div>
    </form></div>}
    <ConfirmDialog open={Boolean(remove)} title={resource?'Delete submitted resource?':'Delete proposal submission?'} message={resource?'Are you sure you want to delete this submitted resource? This resource will no longer appear in the active submission list.':'Are you sure you want to delete this proposal submission? Other proposal versions will remain unchanged.'} loading={busy} onCancel={()=>!busy&&setRemove(null)} onConfirm={deleteRow}/>
  </section>;
}
