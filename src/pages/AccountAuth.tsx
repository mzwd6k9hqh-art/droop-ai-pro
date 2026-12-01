import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, Mail, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ZyraMark } from '@/components/ZyraMark';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable/index';
import { useAccountSession } from '@/lib/useAccountSession';
import { addMemory } from '@/lib/memory';
import { toast } from 'sonner';

type Mode = 'signup' | 'login';

const GoogleLogo = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
);

function afterAuthPath() {
  const p = sessionStorage.getItem('zyra_after_auth');
  return p && p.startsWith('/') && !p.startsWith('//') ? p : '/ai';
}

export default function AccountAuth({ mode }: { mode: Mode }) {
  const navigate = useNavigate();
  const { session } = useAccountSession();
  const [showEmail, setShowEmail] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const isSignup = mode === 'signup';

  useEffect(() => {
    if (session) {
      const path = afterAuthPath();
      sessionStorage.removeItem('zyra_after_auth');
      navigate(path, { replace: true });
    }
  }, [session, navigate]);

  const social = async (provider: 'google' | 'apple') => {
    setBusy(provider);
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin + (isSignup ? '/signup' : '/login') });
    if (result.error) {
      toast.error(result.error.message || 'Sign-in failed. Please try again.');
      setBusy(null);
      return;
    }
    if (result.redirected) return;
    setBusy(null);
  };

  const submitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy('email');
    if (isSignup) {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + '/login' } });
      setBusy(null);
      if (error) return toast.error(error.message);
      if (!data.session) setCheckEmail(true);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(null);
      if (error) toast.error(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message);
    }
  };

  const readFile = async (file?: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error('File is too large (max 5 MB).');
    setImportText(await file.text());
  };

  const saveImport = () => {
    const chunks = importText
      .split(/\n{2,}/)
      .map(s => s.replace(/\s+/g, ' ').trim())
      .filter(s => s.length > 20)
      .slice(0, 30);
    let saved = 0;
    chunks.forEach(c => { if (addMemory(c.slice(0, 300), 'fact')) saved++; });
    if (!saved) return toast.error('Nothing to import. Paste some of your chat history or notes.');
    toast.success(`Imported ${saved} memories. Now create your account to keep them.`);
    setImportOpen(false);
    setImportText('');
    setShowEmail(true);
  };

  const socialBtn = 'h-12 w-full justify-center gap-3 rounded-xl text-sm font-medium';

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-background via-background to-primary/5 px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <ZyraMark tile className="h-14 w-14" />
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-foreground">
            {isSignup ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isSignup ? 'Save your store and pick up where you left off.' : 'Log in to continue with ZYRA.'}
          </p>
        </div>

        {checkEmail ? (
          <div className="rounded-2xl border border-primary/20 bg-card p-6 text-center shadow-sm">
            <Mail className="mx-auto h-8 w-8 text-primary" />
            <p className="mt-3 font-medium text-foreground">Check your email</p>
            <p className="mt-1 text-sm text-muted-foreground">We sent a confirmation link to {email}. Open it to finish signing up.</p>
          </div>
        ) : (
          <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
            <Button variant="outline" className={socialBtn} disabled={!!busy} onClick={() => social('google')}>
              {busy === 'google' ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleLogo />}
              {isSignup ? 'Sign up with Google' : 'Login with Google'}
            </Button>
            <Button variant="outline" className={socialBtn} disabled={!!busy} onClick={() => social('apple')}>
              {busy === 'apple' && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSignup ? 'Sign up with Apple' : 'Login with Apple'}
            </Button>

            {showEmail ? (
              <form onSubmit={submitEmail} className="space-y-3 pt-2">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="h-11 rounded-xl" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" required minLength={6} autoComplete={isSignup ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} className="h-11 rounded-xl" />
                </div>
                <Button type="submit" className="h-12 w-full rounded-xl" disabled={!!busy}>
                  {busy === 'email' && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isSignup ? 'Create account' : 'Log in'}
                </Button>
              </form>
            ) : (
              <Button className={socialBtn} disabled={!!busy} onClick={() => setShowEmail(true)}>
                <Mail className="h-4 w-4" />
                {isSignup ? 'Sign up with Email' : 'Login with Email'}
              </Button>
            )}

            {isSignup && (
              <Button variant="ghost" className={`${socialBtn} text-primary`} onClick={() => setImportOpen(true)}>
                <Upload className="h-4 w-4" />
                Import account from another AI tool
              </Button>
            )}
          </div>
        )}

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
          <Link to={isSignup ? '/login' : '/signup'} className="font-medium text-primary hover:underline">
            {isSignup ? 'Log in' : 'Sign up'}
          </Link>
        </p>
      </div>

      <Dialog open={importOpen} onOpenChange={setImportOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Import from another AI tool</DialogTitle>
            <DialogDescription>Paste your chat history or upload an export file (from ChatGPT, Gemini, Claude…). ZYRA will save it as memory.</DialogDescription>
          </DialogHeader>
          <Textarea rows={7} value={importText} onChange={e => setImportText(e.target.value)} placeholder="Paste your conversations here" className="rounded-xl" />
          <Input type="file" accept=".txt,.json,.md" onChange={e => readFile(e.target.files?.[0])} />
          <Button className="h-11 rounded-xl" onClick={saveImport}>Import</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
