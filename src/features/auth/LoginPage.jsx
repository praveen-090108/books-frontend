import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, BarChart3, Boxes, BriefcaseBusiness, Cloud, Eye, EyeOff, FileText, Headphones, LockKeyhole, Mail, ShieldCheck, Star, UsersRound } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo.jsx';
import currentDashboard from '../../assets/iral-dashboard-current.png';
import { authApi } from '../../api/authApi.js';
import { useAuthStore } from '../../store/authStore.js';
import { firstAccessiblePath } from '../../utils/accessControl.js';

const featureItems = [
  { icon: UsersRound, title: 'Project Management', text: 'Plan, allocate and track projects efficiently' },
  { icon: FileText, title: 'Billing & Invoicing', text: 'Accurate and transparent financial management' },
  { icon: BarChart3, title: 'Real-time Reporting', text: 'Get insights for better decisions' },
  { icon: Boxes, title: 'Resource Management', text: 'Allocate, track and manage your teams' },
  { icon: ShieldCheck, title: 'Secure & Role-based Access', text: 'Your data stays safe and under control' },
  { icon: Cloud, title: 'Anywhere, Anytime', text: 'Access from office or remote' },
];

const metrics = [
  { icon: UsersRound, value: 'Teams', label: 'Resource Management' },
  { icon: BriefcaseBusiness, value: 'Projects', label: 'Cost & Profitability' },
  { icon: BarChart3, value: 'Insights', label: 'Business Reporting' },
  { icon: Star, value: 'GST', label: 'E-Invoice Workflows' },
];

function MarketingPanel() {
  return <section className="relative hidden min-h-screen overflow-hidden bg-gradient-to-br from-white via-[#f8fbff] to-[#eef3ff] lg:block">
    <img src={currentDashboard} alt="" className="absolute bottom-[9%] right-[-8%] h-[68%] w-[72%] rounded-[2rem] border-[10px] border-[#101B46] object-cover object-left-top opacity-90 shadow-[0_30px_70px_rgba(37,74,180,.20)]"/>
    <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,1)_0%,rgba(255,255,255,.99)_36%,rgba(255,255,255,.87)_52%,rgba(245,248,255,.20)_76%,rgba(245,248,255,.05)_100%)]"/>
    <div className="absolute -right-24 top-5 h-44 w-[46%] rotate-[-16deg] rounded-[50%] border-[24px] border-blue-500/80 border-l-violet-500/80 border-b-transparent bg-transparent shadow-[0_12px_36px_rgba(8,102,255,0.12)]"/>
    <div className="absolute inset-x-0 bottom-0 z-10 h-[12%] bg-gradient-to-r from-blue-50 via-indigo-50 to-violet-100 [clip-path:polygon(0_32%,25%_51%,48%_42%,73%_63%,100%_78%,100%_100%,0_100%)]"/>
    <div className="absolute inset-x-0 bottom-[7%] z-10 h-[3%] bg-gradient-to-r from-blue-500/80 to-violet-500/80 [clip-path:polygon(0_45%,27%_72%,48%_50%,73%_78%,100%_100%,100%_100%,0_100%)]"/>
    <div className="absolute left-[61%] top-[9%] z-20 flex items-center gap-3 rounded-2xl border border-blue-100 bg-white/90 px-5 py-3 shadow-[0_14px_35px_rgba(37,74,180,.12)] backdrop-blur"><span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-50 text-blue-600"><BarChart3 className="h-6 w-6"/></span><span className="text-xs font-bold leading-4 text-[#071523]">Track<br/>Progress</span></div>
    <div className="absolute left-[52%] top-[17%] z-20 flex items-center gap-3 rounded-2xl border border-violet-100 bg-white/90 px-5 py-3 shadow-[0_14px_35px_rgba(37,74,180,.12)] backdrop-blur"><span className="grid h-10 w-10 place-items-center rounded-lg bg-violet-50 text-violet-600"><UsersRound className="h-6 w-6"/></span><span className="text-xs font-bold leading-4 text-[#071523]">Manage<br/>Teams</span></div>
    <div className="absolute right-5 top-[16%] z-20 flex items-center gap-3 rounded-2xl border border-blue-100 bg-white/90 px-5 py-3 shadow-[0_14px_35px_rgba(37,74,180,.12)] backdrop-blur"><span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-50 text-blue-600"><FileText className="h-6 w-6"/></span><span className="text-xs font-bold leading-4 text-[#071523]">Generate<br/>Invoices</span></div>
    <div className="relative z-10 flex min-h-screen flex-col px-[5.3%] pb-5 pt-[3.5%]">
      <Link to="/" className="relative block w-fit"><BrandLogo className="w-60 2xl:w-72"/></Link>
      <p className="mt-7 text-[10px] font-black uppercase tracking-[0.34em] text-[#071523] 2xl:text-xs">Projects <span className="text-blue-500">|</span> People <span className="text-violet-500">|</span> Finance <span className="text-blue-500">|</span> Growth</p>
      <div className="mt-5 max-w-[500px] 2xl:max-w-[560px]"><h1 className="text-[clamp(2.4rem,3.25vw,3.7rem)] font-black leading-[1.02] tracking-[-0.045em] text-[#101B46]">All Your Business. <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">One Platform.</span></h1><div className="mt-5 h-1 w-16 bg-blue-600"/><p className="mt-5 max-w-[445px] text-base font-medium leading-6 text-slate-600 2xl:text-lg">IRAL helps you manage projects, resources, billing, invoices and business operations with complete visibility and control.</p></div>
      <div className="mt-7 grid max-w-[500px] grid-cols-3 gap-3 2xl:max-w-[560px]">{featureItems.map(({icon:Icon,title,text},index)=><div key={title} className="rounded-2xl border border-blue-100/80 bg-white/75 p-3 shadow-[0_8px_24px_rgba(37,74,180,.06)] backdrop-blur-sm"><span className={`grid h-10 w-10 place-items-center rounded-xl ${index%2?'bg-violet-50 text-violet-600':'bg-blue-50 text-blue-600'}`}><Icon className="h-5 w-5"/></span><h2 className="mt-2 text-xs font-black text-[#071523]">{title}</h2><p className="mt-1 text-[10px] font-medium leading-4 text-slate-500">{text}</p></div>)}</div>
      <div className="relative z-20 mt-auto grid grid-cols-4 gap-3 pt-8 text-[#101B46]">{metrics.map(({icon:Icon,value,label},index)=><div key={label} className={`flex items-center gap-3 rounded-xl border border-blue-100/80 bg-white/80 p-3 shadow-sm backdrop-blur ${index?'':''}`}><Icon className="h-8 w-8 shrink-0 text-blue-600"/><div><p className="text-base font-black leading-none">{value}</p><p className="mt-1 text-[9px] font-semibold text-slate-500">{label}</p><span className="mt-2 block h-0.5 w-6 bg-gradient-to-r from-blue-500 to-violet-500"/></div></div>)}</div>
    </div>
  </section>;
}

function AuthShell({ title, subtitle, children }) {
  return <main className="grid min-h-screen bg-[#f7fafc] lg:grid-cols-[70%_30%]"><MarketingPanel/><section className="relative flex min-h-screen flex-col overflow-hidden px-5 py-7 sm:px-9 lg:px-7 xl:px-10"><div className="absolute inset-x-0 bottom-0 h-[13%] bg-blue-400 [clip-path:polygon(35%_72%,100%_15%,100%_100%,0_100%)]"/><div className="absolute inset-x-0 bottom-0 h-[9%] bg-violet-700 [clip-path:polygon(55%_65%,100%_15%,100%_100%,0_100%)]"/><div className="relative z-10 flex items-center justify-between text-sm font-bold text-[#101B46]"><Link to="/"><BrandLogo className="w-36 lg:hidden"/></Link><div className="ml-auto flex items-center gap-3"><Headphones className="h-5 w-5"/><span className="hidden sm:inline">Need Help?</span><a href="mailto:support@intelliatech.com" className="ml-2 rounded-lg border border-blue-500 px-6 py-3 font-black text-blue-600 transition hover:bg-blue-50">Contact Us</a></div></div><div className="relative z-10 my-auto mx-auto w-full max-w-[425px] rounded-[1.75rem] border border-white bg-white/95 px-7 py-8 shadow-[0_28px_70px_rgba(6,19,33,0.10)] xl:px-9 xl:py-9"><div className="mb-7 text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-blue-50 text-blue-600"><ShieldCheck className="h-8 w-8"/></span><h2 className="mt-6 text-3xl font-black tracking-tight text-[#101B46]">{title}</h2><p className="mx-auto mt-2 max-w-xs text-sm font-medium leading-5 text-slate-500">{subtitle}</p></div>{children}</div></section></main>;
}

function Input({ label, icon: Icon, endAdornment, ...props }) { return <label className="block"><span className="mb-2 block text-sm font-black text-[#071523]">{label}</span><span className="flex h-14 items-center rounded-lg border border-slate-200 bg-white px-4 focus-within:border-blue-300 focus-within:ring-4 focus-within:ring-blue-50"><Icon className="h-5 w-5 shrink-0 text-slate-400"/><input {...props} className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm font-semibold text-[#071523] outline-none"/>{endAdornment}</span></label>; }
function Alert({ children, success=false }) { return children ? <p className={`rounded-lg px-4 py-3 text-sm font-bold ${success?'bg-emerald-50 text-emerald-700':'bg-red-50 text-red-600'}`}>{children}</p> : null; }
function SubmitButton({ loading, loadingLabel, children }) { return <button disabled={loading} className="group flex h-14 w-full items-center justify-center gap-3 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-5 text-base font-black leading-none text-white shadow-lg shadow-blue-200 transition hover:from-blue-700 hover:to-violet-700 disabled:opacity-60">{loading?loadingLabel:children}{!loading&&<ArrowRight className="h-5 w-5 shrink-0 transition group-hover:translate-x-1"/>}</button>; }

export function LoginPage() {
  const navigate=useNavigate(), location=useLocation(); const {user,setSession}=useAuthStore();
  const [email,setEmail]=useState('admin@intelliatech.com'), [password,setPassword]=useState('admin123');
  const [showPassword,setShowPassword]=useState(false), [remember,setRemember]=useState(true);
  const [error,setError]=useState(''), [loading,setLoading]=useState(false);
  if(user) return <Navigate to={firstAccessiblePath(user)} replace/>;
  async function submit(e){ e.preventDefault(); setLoading(true); setError(''); try { const session=await authApi.login({email:email.trim(),password}); setSession(session); navigate(location.state?.from?.pathname||firstAccessiblePath(session.user),{replace:true}); } catch(err){ setError(err.response?.data?.message||'Invalid email or password.'); } finally { setLoading(false); } }
  return <AuthShell title="Welcome Back" subtitle="Sign in to your IRAL account to continue."><form onSubmit={submit} className="space-y-5"><Input label="Email Address" icon={Mail} type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email"/><Input label="Password" icon={LockKeyhole} type={showPassword?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password" endAdornment={<button type="button" onClick={()=>setShowPassword((value)=>!value)} aria-label={showPassword?'Hide password':'Show password'} className="text-slate-400 hover:text-blue-600">{showPassword?<EyeOff className="h-5 w-5"/>:<Eye className="h-5 w-5"/>}</button>}/><div className="flex items-center justify-between gap-3"><label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-600"><input type="checkbox" checked={remember} onChange={(e)=>setRemember(e.target.checked)} className="h-5 w-5 accent-blue-600"/>Remember me</label><Link to="/forgot-password" className="text-sm font-bold text-blue-600 hover:underline">Forgot password?</Link></div><Alert>{error}</Alert><SubmitButton loading={loading} loadingLabel="Signing in...">Sign In</SubmitButton><div className="border-t pt-5 text-center text-sm font-medium text-slate-500">New to IRAL? <a href="mailto:sales@intelliatech.com?subject=IRAL%20Free%20Trial%20Request" className="ml-1 font-black text-blue-600">Request a Trial</a></div></form></AuthShell>;
}

export function ForgotPasswordPage(){
 const [email,setEmail]=useState(''),[error,setError]=useState(''),[message,setMessage]=useState(''),[token,setToken]=useState(''),[loading,setLoading]=useState(false);
 async function submit(e){e.preventDefault();setLoading(true);setError('');try{const result=await authApi.forgotPassword(email.trim());setMessage(result.message);setToken(result.resetToken||'');}catch(err){setError(err.response?.data?.message||'Unable to start password reset.');}finally{setLoading(false);}}
 return <AuthShell title="Forgot Password" subtitle="Request a secure password reset link."><form onSubmit={submit} className="space-y-5"><Input label="Account Email" icon={Mail} type="email" value={email} onChange={e=>setEmail(e.target.value)} required/><Alert>{error}</Alert><Alert success>{message}</Alert>{token&&<Link to={`/reset-password?token=${encodeURIComponent(token)}`} className="flex h-11 items-center justify-center rounded-lg border border-emerald-300 bg-emerald-50 text-sm font-black text-emerald-700">Continue to Reset Password</Link>}<SubmitButton loading={loading} loadingLabel="Preparing...">Reset Password</SubmitButton><Link to="/sign-in" className="block text-center text-sm font-bold text-slate-600">Back to Login</Link></form></AuthShell>;
}

export function ResetPasswordPage(){
 const [params]=useSearchParams(), navigate=useNavigate(); const [password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(false);
 async function submit(e){e.preventDefault();if(password!==confirm){setError('Passwords do not match.');return;}setLoading(true);setError('');try{await authApi.resetPassword(params.get('token')||'',password);navigate('/sign-in',{replace:true,state:{passwordReset:true}});}catch(err){setError(err.response?.data?.message||'Unable to reset password.');}finally{setLoading(false);}}
 return <AuthShell title="Reset Password" subtitle="Choose a new password with at least 8 characters."><form onSubmit={submit} className="space-y-5"><Input label="New Password" icon={LockKeyhole} type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={8} required/><Input label="Confirm Password" icon={LockKeyhole} type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} minLength={8} required/><Alert>{error}</Alert><SubmitButton loading={loading} loadingLabel="Saving...">Save New Password</SubmitButton></form></AuthShell>;
}
