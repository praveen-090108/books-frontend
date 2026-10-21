import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, BarChart3, Boxes, BriefcaseBusiness, Cloud, Eye, EyeOff, FileText, Headphones, LockKeyhole, Mail, ShieldCheck, Star, UsersRound } from 'lucide-react';
import intelliaTechLogo from '../../assets/intelliatech-logo-black-tm.png';
import loginOfficeHero from '../../assets/login-office-hero.png';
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
  { icon: UsersRound, value: '500+', label: 'Professionals Managed' },
  { icon: BriefcaseBusiness, value: '100+', label: 'Projects Delivered' },
  { icon: BarChart3, value: '99.9%', label: 'Data Security' },
  { icon: Star, value: '4.8/5', label: 'Customer Satisfaction' },
];

function MarketingPanel() {
  return <section className="relative hidden min-h-screen overflow-hidden bg-[#f7f3ef] lg:block">
    <img src={loginOfficeHero} alt="" className="absolute inset-0 h-full w-full object-cover object-center"/>
    <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.98)_0%,rgba(255,255,255,0.96)_30%,rgba(255,255,255,0.72)_43%,rgba(255,255,255,0.08)_68%,rgba(255,255,255,0)_100%)]"/>
    <div className="absolute -right-24 top-6 h-48 w-[46%] rotate-[-16deg] rounded-[50%] border-[28px] border-red-600 border-l-orange-400 border-b-transparent bg-transparent shadow-[0_10px_18px_rgba(220,38,38,0.18)]"/>
    <div className="absolute inset-x-0 bottom-0 z-10 h-[17%] bg-[#061321] [clip-path:polygon(0_18%,25%_42%,48%_31%,73%_54%,100%_82%,100%_100%,0_100%)]"/>
    <div className="absolute inset-x-0 bottom-[12%] z-10 h-[7%] bg-red-600 [clip-path:polygon(0_40%,27%_70%,48%_48%,73%_76%,100%_100%,100%_100%,0_100%)]"/>
    <div className="absolute left-[61%] top-[9%] z-20 flex items-center gap-3 rounded-2xl bg-white/95 px-5 py-3 shadow-xl"><span className="grid h-10 w-10 place-items-center rounded-lg bg-red-50 text-red-600"><BarChart3 className="h-6 w-6"/></span><span className="text-xs font-bold leading-4 text-[#071523]">Track<br/>Progress</span></div>
    <div className="absolute left-[52%] top-[17%] z-20 flex items-center gap-3 rounded-2xl bg-white/95 px-5 py-3 shadow-xl"><span className="grid h-10 w-10 place-items-center rounded-lg bg-red-50 text-red-600"><UsersRound className="h-6 w-6"/></span><span className="text-xs font-bold leading-4 text-[#071523]">Manage<br/>Teams</span></div>
    <div className="absolute right-5 top-[16%] z-20 flex items-center gap-3 rounded-2xl bg-white/95 px-5 py-3 shadow-xl"><span className="grid h-10 w-10 place-items-center rounded-lg bg-red-50 text-red-600"><FileText className="h-6 w-6"/></span><span className="text-xs font-bold leading-4 text-[#071523]">Generate<br/>Invoices</span></div>
    <div className="relative z-10 flex min-h-screen flex-col px-[5.3%] pb-5 pt-[3.5%]">
      <div className="relative w-fit"><img src={intelliaTechLogo} alt="IntelliaTech Books" className="w-60 2xl:w-72"/><span className="absolute -bottom-3 right-2 text-[10px] font-black tracking-[0.48em] text-red-600">BOOKS</span></div>
      <p className="mt-8 text-[10px] font-black uppercase tracking-[0.34em] text-[#071523] 2xl:text-xs">Projects <span className="text-red-600">|</span> People <span className="text-red-600">|</span> Finance <span className="text-red-600">|</span> Growth</p>
      <div className="mt-5 max-w-[500px] 2xl:max-w-[560px]"><h1 className="text-[clamp(2.4rem,3.25vw,3.7rem)] font-black leading-[1.02] tracking-[-0.045em] text-[#071523]">All your business operations in one <span className="text-red-600">powerful platform.</span></h1><div className="mt-5 h-1 w-16 bg-red-600"/><p className="mt-5 max-w-[445px] text-base font-medium leading-6 text-slate-600 2xl:text-lg">IntelliaTech Books helps you manage projects, resources, billing, invoices and financial operations with complete visibility and control.</p></div>
      <div className="mt-8 grid max-w-[485px] grid-cols-3 gap-x-7 gap-y-7 2xl:max-w-[550px]">{featureItems.map(({icon:Icon,title,text})=><div key={title}><span className="grid h-11 w-11 place-items-center rounded-xl bg-red-50/95 text-red-600 shadow-sm"><Icon className="h-6 w-6"/></span><h2 className="mt-2 text-xs font-black text-[#071523]">{title}</h2><p className="mt-1 text-[11px] font-medium leading-4 text-slate-600">{text}</p></div>)}</div>
      <div className="relative z-20 mt-auto grid grid-cols-4 gap-4 pt-12 text-white">{metrics.map(({icon:Icon,value,label},index)=><div key={label} className={`flex items-center gap-3 ${index?'border-l border-white/35 pl-5':''}`}><Icon className="h-9 w-9 shrink-0 text-red-500"/><div><p className="text-xl font-black leading-none">{value}</p><p className="mt-1 text-[10px] font-medium text-slate-200">{label}</p><span className="mt-2 block h-0.5 w-6 bg-red-500"/></div></div>)}</div>
    </div>
  </section>;
}

function AuthShell({ title, subtitle, children }) {
  return <main className="grid min-h-screen bg-[#f7fafc] lg:grid-cols-[70%_30%]"><MarketingPanel/><section className="relative flex min-h-screen flex-col overflow-hidden px-5 py-7 sm:px-9 lg:px-7 xl:px-10"><div className="absolute inset-x-0 bottom-0 h-[13%] bg-red-400 [clip-path:polygon(35%_72%,100%_15%,100%_100%,0_100%)]"/><div className="absolute inset-x-0 bottom-0 h-[9%] bg-red-700 [clip-path:polygon(55%_65%,100%_15%,100%_100%,0_100%)]"/><div className="relative z-10 flex items-center justify-between text-sm font-bold text-[#071523]"><img src={intelliaTechLogo} alt="IntelliaTech Books" className="w-44 lg:hidden"/><div className="ml-auto flex items-center gap-3"><Headphones className="h-5 w-5"/><span className="hidden sm:inline">Need Help?</span><a href="mailto:support@intelliatech.com" className="ml-2 rounded-lg border border-red-500 px-6 py-3 font-black text-red-600 transition hover:bg-red-50">Contact Us</a></div></div><div className="relative z-10 my-auto mx-auto w-full max-w-[425px] rounded-[1.75rem] border border-white bg-white/95 px-7 py-8 shadow-[0_28px_70px_rgba(6,19,33,0.10)] xl:px-9 xl:py-9"><div className="mb-7 text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-red-50 text-red-600"><ShieldCheck className="h-8 w-8"/></span><h2 className="mt-6 text-3xl font-black tracking-tight text-[#071523]">{title}</h2><p className="mx-auto mt-2 max-w-xs text-sm font-medium leading-5 text-slate-500">{subtitle}</p></div>{children}</div></section></main>;
}

function Input({ label, icon: Icon, endAdornment, ...props }) { return <label className="block"><span className="mb-2 block text-sm font-black text-[#071523]">{label}</span><span className="flex h-14 items-center rounded-lg border border-slate-200 bg-white px-4 focus-within:border-red-300 focus-within:ring-4 focus-within:ring-red-50"><Icon className="h-5 w-5 shrink-0 text-slate-400"/><input {...props} className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm font-semibold text-[#071523] outline-none"/>{endAdornment}</span></label>; }
function Alert({ children, success=false }) { return children ? <p className={`rounded-lg px-4 py-3 text-sm font-bold ${success?'bg-emerald-50 text-emerald-700':'bg-red-50 text-red-600'}`}>{children}</p> : null; }
function SubmitButton({ loading, loadingLabel, children }) { return <button disabled={loading} className="group flex h-14 w-full items-center justify-center gap-3 rounded-lg bg-gradient-to-r from-red-600 to-red-500 px-5 text-base font-black leading-none text-white shadow-lg shadow-red-200 transition hover:from-red-700 hover:to-red-600 disabled:opacity-60">{loading?loadingLabel:children}{!loading&&<ArrowRight className="h-5 w-5 shrink-0 transition group-hover:translate-x-1"/>}</button>; }

export function LoginPage() {
  const navigate=useNavigate(), location=useLocation(); const {user,setSession}=useAuthStore();
  const [email,setEmail]=useState('admin@intelliatech.com'), [password,setPassword]=useState('admin123');
  const [showPassword,setShowPassword]=useState(false), [remember,setRemember]=useState(true);
  const [error,setError]=useState(''), [loading,setLoading]=useState(false);
  if(user) return <Navigate to={firstAccessiblePath(user)} replace/>;
  async function submit(e){ e.preventDefault(); setLoading(true); setError(''); try { const session=await authApi.login({email:email.trim(),password}); setSession(session); navigate(location.state?.from?.pathname||firstAccessiblePath(session.user),{replace:true}); } catch(err){ setError(err.response?.data?.message||'Invalid email or password.'); } finally { setLoading(false); } }
  return <AuthShell title="Welcome Back" subtitle="Sign in to your IntelliaTech Books account to continue."><form onSubmit={submit} className="space-y-5"><Input label="Email Address" icon={Mail} type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email"/><Input label="Password" icon={LockKeyhole} type={showPassword?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password" endAdornment={<button type="button" onClick={()=>setShowPassword((value)=>!value)} aria-label={showPassword?'Hide password':'Show password'} className="text-slate-400 hover:text-red-600">{showPassword?<EyeOff className="h-5 w-5"/>:<Eye className="h-5 w-5"/>}</button>}/><div className="flex items-center justify-between gap-3"><label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-600"><input type="checkbox" checked={remember} onChange={(e)=>setRemember(e.target.checked)} className="h-5 w-5 accent-red-600"/>Remember me</label><Link to="/forgot-password" className="text-sm font-bold text-red-600 hover:underline">Forgot password?</Link></div><Alert>{error}</Alert><SubmitButton loading={loading} loadingLabel="Signing in...">Sign In</SubmitButton><div className="border-t pt-5 text-center text-sm font-medium text-slate-500">New to IntelliaTech Books? <a href="mailto:sales@intelliatech.com" className="ml-1 font-black text-red-600">Contact Us</a></div></form></AuthShell>;
}

export function ForgotPasswordPage(){
 const [email,setEmail]=useState(''),[error,setError]=useState(''),[message,setMessage]=useState(''),[token,setToken]=useState(''),[loading,setLoading]=useState(false);
 async function submit(e){e.preventDefault();setLoading(true);setError('');try{const result=await authApi.forgotPassword(email.trim());setMessage(result.message);setToken(result.resetToken||'');}catch(err){setError(err.response?.data?.message||'Unable to start password reset.');}finally{setLoading(false);}}
 return <AuthShell title="Forgot Password" subtitle="Request a secure password reset link."><form onSubmit={submit} className="space-y-5"><Input label="Account Email" icon={Mail} type="email" value={email} onChange={e=>setEmail(e.target.value)} required/><Alert>{error}</Alert><Alert success>{message}</Alert>{token&&<Link to={`/reset-password?token=${encodeURIComponent(token)}`} className="flex h-11 items-center justify-center rounded-lg border border-emerald-300 bg-emerald-50 text-sm font-black text-emerald-700">Continue to Reset Password</Link>}<SubmitButton loading={loading} loadingLabel="Preparing...">Reset Password</SubmitButton><Link to="/login" className="block text-center text-sm font-bold text-slate-600">Back to Login</Link></form></AuthShell>;
}

export function ResetPasswordPage(){
 const [params]=useSearchParams(), navigate=useNavigate(); const [password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(false);
 async function submit(e){e.preventDefault();if(password!==confirm){setError('Passwords do not match.');return;}setLoading(true);setError('');try{await authApi.resetPassword(params.get('token')||'',password);navigate('/login',{replace:true,state:{passwordReset:true}});}catch(err){setError(err.response?.data?.message||'Unable to reset password.');}finally{setLoading(false);}}
 return <AuthShell title="Reset Password" subtitle="Choose a new password with at least 8 characters."><form onSubmit={submit} className="space-y-5"><Input label="New Password" icon={LockKeyhole} type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={8} required/><Input label="Confirm Password" icon={LockKeyhole} type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} minLength={8} required/><Alert>{error}</Alert><SubmitButton loading={loading} loadingLabel="Saving...">Save New Password</SubmitButton></form></AuthShell>;
}
