import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Eye, EyeOff, Headphones, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo.jsx';
import { authApi } from '../../api/authApi.js';
import { useAuthStore } from '../../store/authStore.js';
import { canAccessPath, firstAccessiblePath } from '../../utils/accessControl.js';

const benefits = ['Manage every business operation in one place', 'Clear insights without unnecessary complexity', 'Secure access for your entire team'];

function MarketingPanel() {
  return <section className="relative hidden min-h-screen overflow-hidden border-r border-slate-100 bg-white lg:block">
    <div className="absolute -left-40 bottom-[-14rem] h-[32rem] w-[32rem] rounded-full bg-blue-50"/>
    <div className="absolute -right-36 top-[-12rem] h-[30rem] w-[30rem] rounded-full bg-violet-50"/>
    <div className="absolute right-[12%] top-[22%] h-28 w-28 rounded-full bg-gradient-to-br from-blue-100 to-violet-100 opacity-70 blur-2xl"/>
    <div className="relative z-10 flex min-h-screen flex-col px-[9%] py-[7%]">
      <Link to="/" className="block w-fit"><BrandLogo className="w-52 2xl:w-60"/></Link>
      <div className="my-auto max-w-[620px] pb-16">
        <p className="mb-5 text-xs font-extrabold uppercase tracking-[0.28em] text-blue-600">Simple. Connected. Powerful.</p>
        <h1 className="text-[clamp(3rem,5vw,5.4rem)] font-black leading-[0.98] tracking-[-0.055em] text-[#101B46]">Run your business with <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">clarity.</span></h1>
        <p className="mt-7 max-w-[540px] text-lg font-medium leading-8 text-slate-500">IRAL brings projects, people, finance and reporting together in one clean workspace.</p>
        <div className="mt-9 space-y-4">{benefits.map((benefit)=><div key={benefit} className="flex items-center gap-3 text-sm font-semibold text-slate-700"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blue-50 text-blue-600"><Check className="h-4 w-4" strokeWidth={3}/></span>{benefit}</div>)}</div>
      </div>
      <p className="text-xs font-semibold text-slate-400">All Your Business. One Platform.</p>
    </div>
  </section>;
}

function AuthShell({ title, subtitle, children }) {
  return <main className="grid min-h-screen bg-[#fbfcff] lg:grid-cols-[58%_42%]"><MarketingPanel/><section className="relative flex min-h-screen flex-col px-5 py-6 sm:px-9 lg:px-10 xl:px-16"><div className="flex items-center justify-between text-sm font-bold text-[#101B46]"><Link to="/"><BrandLogo className="w-36 lg:hidden"/></Link><div className="ml-auto flex items-center gap-2 text-slate-600"><Headphones className="h-4 w-4"/><span className="hidden sm:inline">Need help?</span><a href="mailto:support@intelliatech.com" className="ml-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-bold text-blue-600 transition hover:border-blue-200 hover:bg-blue-50">Contact us</a></div></div><div className="my-auto mx-auto w-full max-w-[410px] py-10"><div className="mb-8"><span className="grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-blue-600"><ShieldCheck className="h-6 w-6"/></span><h2 className="mt-5 text-3xl font-black tracking-tight text-[#101B46]">{title}</h2><p className="mt-2 text-sm font-medium leading-6 text-slate-500">{subtitle}</p></div>{children}</div><p className="text-center text-xs font-medium text-slate-400">Secure access powered by IRAL</p></section></main>;
}

function Input({ label, icon: Icon, endAdornment, ...props }) { return <label className="block"><span className="mb-2 block text-sm font-black text-[#071523]">{label}</span><span className="flex h-14 items-center rounded-lg border border-slate-200 bg-white px-4 focus-within:border-blue-300 focus-within:ring-4 focus-within:ring-blue-50"><Icon className="h-5 w-5 shrink-0 text-slate-400"/><input {...props} className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm font-semibold text-[#071523] outline-none"/>{endAdornment}</span></label>; }
function Alert({ children, success=false }) { return children ? <p className={`rounded-lg px-4 py-3 text-sm font-bold ${success?'bg-emerald-50 text-emerald-700':'bg-red-50 text-red-600'}`}>{children}</p> : null; }
function SubmitButton({ loading, loadingLabel, children }) { return <button disabled={loading} className="group flex h-14 w-full items-center justify-center gap-3 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-5 text-base font-black leading-none text-white shadow-lg shadow-blue-200 transition hover:from-blue-700 hover:to-violet-700 disabled:opacity-60">{loading?loadingLabel:children}{!loading&&<ArrowRight className="h-5 w-5 shrink-0 transition group-hover:translate-x-1"/>}</button>; }

function postLoginDestination(user, requestedPath) {
  const fallback = firstAccessiblePath(user);
  if (!requestedPath || requestedPath === '/sign-in') return fallback;
  if (requestedPath.startsWith('/settings')) {
    return ['admin', 'accountant'].includes(user?.role) ? requestedPath : fallback;
  }
  return canAccessPath(user, requestedPath) ? requestedPath : fallback;
}

export function LoginPage({platform=false}) {
  const navigate=useNavigate(), location=useLocation(); const setSession=useAuthStore((state)=>state.setSession);
  const [email,setEmail]=useState(''), [password,setPassword]=useState('');
  const [showPassword,setShowPassword]=useState(false), [remember,setRemember]=useState(true);
  const [error,setError]=useState(''), [loading,setLoading]=useState(false);
  // Keep the login form available even when a stale session exists. This lets
  // users switch accounts instead of being redirected back to the last page.
  async function submit(e){ e.preventDefault(); setLoading(true); setError(''); try { const session=platform?await authApi.platformLogin({email:email.trim(),password}):await authApi.login({email:email.trim(),password}); setSession(session); navigate(platform?'/platform/dashboard':postLoginDestination(session.user,location.state?.from?.pathname),{replace:true}); } catch(err){ setError(err.response?.data?.message||'Invalid email or password.'); } finally { setLoading(false); } }
  return <AuthShell title={platform?'Platform Super Admin':'Welcome Back'} subtitle={platform?'Sign in to manage IRAL organizations and platform services.':'Sign in to your IRAL account to continue.'}><form onSubmit={submit} className="space-y-5"><Input label="Email or Username" icon={Mail} type="text" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="username"/><Input label="Password" icon={LockKeyhole} type={showPassword?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password" endAdornment={<button type="button" onClick={()=>setShowPassword((value)=>!value)} aria-label={showPassword?'Hide password':'Show password'} className="text-slate-400 hover:text-blue-600">{showPassword?<EyeOff className="h-5 w-5"/>:<Eye className="h-5 w-5"/>}</button>}/><div className="flex items-center justify-between gap-3"><label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-600"><input type="checkbox" checked={remember} onChange={(e)=>setRemember(e.target.checked)} className="h-5 w-5 accent-blue-600"/>Remember me</label>{!platform&&<Link to="/forgot-password" className="text-sm font-bold text-blue-600 hover:underline">Forgot password?</Link>}</div><Alert>{error}</Alert><SubmitButton loading={loading} loadingLabel="Signing in...">Sign In</SubmitButton>{platform?<div className="border-t pt-5 text-center text-sm font-medium text-slate-500"><Link to="/sign-in" className="font-black text-blue-600">Organization login</Link></div>:<div className="border-t pt-5 text-center text-sm font-medium text-slate-500">New to IRAL? <Link to="/register" className="ml-1 font-black text-blue-600">Start Free</Link></div>}</form></AuthShell>;
}

export function ForgotPasswordPage(){
 const [email,setEmail]=useState(''),[error,setError]=useState(''),[message,setMessage]=useState(''),[loading,setLoading]=useState(false);
 async function submit(e){e.preventDefault();setLoading(true);setError('');try{const result=await authApi.forgotPassword(email.trim());setMessage(result.message);}catch(err){setError(err.response?.data?.message||'Unable to start password reset.');}finally{setLoading(false);}}
 return <AuthShell title="Forgot Password" subtitle="Request a secure password reset link."><form onSubmit={submit} className="space-y-5"><Input label="Account Email" icon={Mail} type="email" value={email} onChange={e=>setEmail(e.target.value)} required/><Alert>{error}</Alert><Alert success>{message}</Alert><SubmitButton loading={loading} loadingLabel="Preparing...">Reset Password</SubmitButton><Link to="/sign-in" className="block text-center text-sm font-bold text-slate-600">Back to Login</Link></form></AuthShell>;
}

export function ResetPasswordPage(){
 const [params]=useSearchParams(), navigate=useNavigate(); const [password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(false);
 async function submit(e){e.preventDefault();if(password!==confirm){setError('Passwords do not match.');return;}setLoading(true);setError('');try{await authApi.resetPassword(params.get('token')||'',password);navigate('/sign-in',{replace:true,state:{passwordReset:true}});}catch(err){setError(err.response?.data?.message||'Unable to reset password.');}finally{setLoading(false);}}
 return <AuthShell title="Reset Password" subtitle="Choose a new password with at least 8 characters."><form onSubmit={submit} className="space-y-5"><Input label="New Password" icon={LockKeyhole} type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={8} required/><Input label="Confirm Password" icon={LockKeyhole} type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} minLength={8} required/><Alert>{error}</Alert><SubmitButton loading={loading} loadingLabel="Saving...">Save New Password</SubmitButton></form></AuthShell>;
}

export function AcceptInvitationPage(){
 const [params]=useSearchParams(), token=params.get('token')||'';
 const [details,setDetails]=useState(null),[password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[accepted,setAccepted]=useState(false);
 useEffect(()=>{authApi.validateInvitation(token).then(setDetails).catch(err=>setError(err.response?.data?.message||'This invitation link is invalid or has expired.')).finally(()=>setLoading(false));},[token]);
 async function submit(e){e.preventDefault();if(password!==confirm){setError('Passwords do not match.');return;}if(!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,}/.test(password)){setError('Use at least 12 characters with uppercase, lowercase, number and special character.');return;}setSaving(true);setError('');try{await authApi.acceptInvitation(token,password);setAccepted(true);}catch(err){setError(err.response?.data?.message||'Unable to accept this invitation.');}finally{setSaving(false);}}
 if(accepted)return <AuthShell title="Account Activated" subtitle="Your invitation has been accepted. You can now sign in securely."><Link to="/sign-in" replace className="flex h-14 w-full items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 font-black text-white">Go to Login</Link></AuthShell>;
 return <AuthShell title="Accept Invitation" subtitle={loading?'Validating your secure invitation…':details?`Join ${details.organizationName} on IRAL.`:'Invitation validation failed.'}>{details&&<div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-[#101B46]"><p className="font-black">{details.userName}</p><p className="mt-1 font-medium">{details.email}</p><p className="mt-1 font-medium">Role: {details.role}</p><p className="mt-2 text-xs text-slate-500">Expires: {new Date(details.expiresAt).toLocaleString('en-IN')}</p></div>}{!loading&&details&&<form onSubmit={submit} className="space-y-5"><Input label="Create Password" icon={LockKeyhole} type="password" value={password} onChange={e=>setPassword(e.target.value)} required/><Input label="Confirm Password" icon={LockKeyhole} type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} required/><Alert>{error}</Alert><SubmitButton loading={saving} loadingLabel="Activating…">Activate Account</SubmitButton></form>}{!loading&&!details&&<><Alert>{error}</Alert><Link to="/sign-in" className="mt-5 block text-center text-sm font-black text-blue-600">Go to Login</Link></>}</AuthShell>;
}
