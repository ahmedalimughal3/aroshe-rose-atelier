import { useEffect,useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ShieldCheck } from 'lucide-react';
export default function AdminMfa(){
 const navigate=useNavigate();const {refresh}=useAuth();const [factor,setFactor]=useState('');const [qr,setQr]=useState('');const [code,setCode]=useState('');const [error,setError]=useState('');const [busy,setBusy]=useState(false);const [ready,setReady]=useState(false);
 useEffect(()=>{supabase.auth.mfa.listFactors().then(({data,error})=>{if(error){setError(error.message);return;}const verified=data.totp.find(f=>f.status==='verified');if(verified)setFactor(verified.id);setReady(true);});},[]);
 async function enroll(){setBusy(true);setError('');const existing=await supabase.auth.mfa.listFactors();for(const f of existing.data?.totp||[]){if((f.status as string)==='unverified')await supabase.auth.mfa.unenroll({factorId:f.id});}const {data,error}=await supabase.auth.mfa.enroll({factorType:'totp',friendlyName:'AROSHE Admin'});if(error)setError(error.message);else{setFactor(data.id);setQr(data.totp.qr_code);}setBusy(false);}
 return <section className="site-width py-16"><div className="max-w-md mx-auto"><ShieldCheck className="text-primary w-8 h-8 mb-5"/><h1 className="brand-font text-4xl mb-5">Two-factor verification</h1>{qr&&<img src={qr} alt="Scan with your authenticator app" className="w-56 h-56 mb-5"/>}{!factor?<Button disabled={busy||!ready} onClick={enroll}>Set up authenticator</Button>:<form className="space-y-4" onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');const {error}=await supabase.auth.mfa.challengeAndVerify({factorId:factor,code});if(error)setError(error.message);else{setQr('');await refresh();navigate('/admin');}setBusy(false);}}><Label htmlFor="authenticator-code">Authenticator code</Label><Input id="authenticator-code" inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6}" maxLength={6} value={code} onChange={e=>setCode(e.target.value)}/><Button disabled={busy}>Verify and open admin</Button></form>}{error&&<p className="text-destructive text-sm mt-4" role="alert">{error}</p>}<Button variant="link" className="px-0 mt-6" onClick={()=>supabase.auth.signOut()}>Sign out</Button></div></section>;
}
