import { useEffect,useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
export default function ResetPassword(){
 const [recovery,setRecovery]=useState(window.location.hash.includes('type=recovery')); const [password,setPassword]=useState('');const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);
 useEffect(()=>{const {data:{subscription}}=supabase.auth.onAuthStateChange(event=>{if(event==='PASSWORD_RECOVERY')setRecovery(true);});return()=>subscription.unsubscribe();},[]);
 return <section className="site-width py-20"><div className="max-w-md mx-auto"><h1 className="brand-font text-4xl mb-8">Set a new password</h1>{!recovery?<p role="alert">Open the password reset link from your email to continue.</p>:<form className="space-y-4" onSubmit={async e=>{e.preventDefault();setBusy(true);const {error}=await supabase.auth.updateUser({password});setMessage(error?.message||'Password updated. You can now sign in with your new password.');setBusy(false);}}><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" minLength={12} maxLength={128} autoComplete="new-password" required value={password} onChange={e=>setPassword(e.target.value)}/><Button disabled={busy}>Update password</Button><p role="status" className="text-sm">{message}</p></form>}</div></section>;
}