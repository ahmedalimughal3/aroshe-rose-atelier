import { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Mail, ShieldCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { z } from 'zod';
export default function Login(){
 const [params]=useSearchParams(); const admin=params.get('admin')==='1'; const {user,loading,isAdmin}=useAuth();
 const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [code,setCode]=useState('');
 const [mode,setMode]=useState<'login'|'signup'|'forgot'>('login');const [sent,setSent]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [notice,setNotice]=useState('');
 if(!loading&&user) return <Navigate to={admin&&isAdmin?'/admin':'/account'} replace/>;
 async function submit(e:React.FormEvent){e.preventDefault();setError('');setNotice('');setBusy(true);
 try{
  const address=z.string().trim().email().max(255).parse(email);
  if(mode==='forgot'){
   const result=await supabase.auth.resetPasswordForEmail(address,{redirectTo:`${window.location.origin}/reset-password`});if(result.error)throw result.error;setNotice('Check your email for a password reset link.');
  }else if(admin){
   if(mode==='signup'){
    z.string().min(12).max(128).parse(password);
    const result=await supabase.auth.signUp({email:address,password,options:{emailRedirectTo:window.location.origin}});if(result.error)throw result.error;
    setNotice(result.data.session?'Account created.':'Check your email and confirm your account before signing in.');
   }else {const result=await supabase.auth.signInWithPassword({email:address,password});if(result.error)throw result.error;}
  }else if(sent){
   z.string().regex(/^\d{4,8}$/).parse(code);
   const result=await supabase.auth.verifyOtp({email:address,token:code,type:'email'});if(result.error)throw result.error;
  }else{
   const result=await supabase.auth.signInWithOtp({email:address,options:{shouldCreateUser:true,emailRedirectTo:window.location.origin}});if(result.error)throw result.error;
   setSent(true);setNotice('Check your email for your sign-in code or secure sign-in link.');
  }
 }catch(err){setError(err instanceof z.ZodError?'Please check your email, code, or password (minimum 12 characters).':err instanceof Error?err.message:'Unable to sign in. Try again.');}finally{setBusy(false);}}
 return <section className="site-width py-16 md:py-24"><div className="max-w-md mx-auto"><div className="mb-8"><p className="eyebrow mb-3">AROSHE ACCOUNT</p>{admin?<ShieldCheck className="text-primary mb-4"/>:<Mail className="text-primary mb-4"/>}<h1 className="brand-font text-4xl">{mode==='forgot'?'Reset password':admin?'Admin sign in':sent?'Check your email':'Welcome to AROSHE'}</h1></div>
 <form onSubmit={submit} className="space-y-5"><div><Label htmlFor="email">Email address</Label><Input id="email" type="email" autoComplete="email" required maxLength={255} value={email} onChange={e=>{setEmail(e.target.value);setSent(false);}}/></div>
 {admin&&mode!=='forgot'&&<div><Label htmlFor="password">{mode==='signup'?'Choose a new password':'Password'}</Label><Input id="password" type="password" required minLength={mode==='signup'?12:1} maxLength={128} autoComplete={mode==='signup'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)}/></div>}
 {!admin&&sent&&<div><Label htmlFor="email-code">Email code</Label><Input id="email-code" inputMode="numeric" autoComplete="one-time-code" minLength={4} maxLength={8} required value={code} onChange={e=>setCode(e.target.value)}/></div>}
 {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}{notice&&<p role="status" className="text-sm text-muted-foreground">{notice}</p>}
 <Button className="w-full" disabled={busy}>{busy?'Please wait…':mode==='forgot'?'Send reset link':admin?(mode==='signup'?'Create account':'Sign in'):sent?'Verify code':'Send sign-in code'}</Button>
 </form><div className="mt-5 flex flex-wrap gap-3">{admin&&<><Button variant="link" className="px-0" onClick={()=>{setMode(mode==='signup'?'login':'signup');setNotice('');setError('');}}>{mode==='signup'?'Already registered? Sign in':'First time? Create account'}</Button><Button variant="link" className="px-0" onClick={()=>setMode(mode==='forgot'?'login':'forgot')}>Forgot password?</Button></>}{!admin&&sent&&<Button variant="link" onClick={()=>{setSent(false);setCode('');}}>Send another code</Button>}</div><Button asChild variant="link" className="px-0 mt-6"><Link to={admin?'/login':'/login?admin=1'}>{admin?'Customer sign in':'Admin sign in'}</Link></Button></div></section>;
}