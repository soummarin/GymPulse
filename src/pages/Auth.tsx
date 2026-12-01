import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, User, Loader2, Eye, EyeOff, Sparkles } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import logo from "@/images/logo.jpg";
import gymBg from "@/images/gym-bg.jpg";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [authAction, setAuthAction] = useState<{ type: 'signup' | 'recovery', email: string } | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  const { signIn, signUp, signInWithGoogle, signInAsDemo } = useAuth();
  const navigate = useNavigate();

  const handleDemoAccess = () => {
    signInAsDemo();
    toast.success("Bienvenue dans la démo interactive GymPulse !");
    navigate("/");
  };

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (resendCooldown > 0) {
      timer = setTimeout(() => setResendCooldown(c => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleResendEmail = async () => {
    if (!authAction || resendCooldown > 0) return;
    setLoading(true);
    let errorToReport = null;

    if (authAction.type === 'recovery') {
      const { error } = await supabase.auth.resetPasswordForEmail(authAction.email, {
        redirectTo: window.location.origin
      });
      errorToReport = error;
    } else {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: authAction.email,
        options: { emailRedirectTo: window.location.origin }
      });
      errorToReport = error;
    }

    setLoading(false);
    if (errorToReport) {
      toast.error(errorToReport.message);
    } else {
      toast.success("Vérifiez votre boîte de réception (et vos spams).");
      setResendCooldown(60);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Veuillez entrer votre email");
      return;
    }

    setLoading(true);

    if (isForgotPassword) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });
      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Email de réinitialisation envoyé ! Vérifiez votre boîte mail.");
        setAuthAction({ type: 'recovery', email });
      }
      setLoading(false);
      return;
    }

    if (isLogin) {
      const { error } = await signIn(email, password);
      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Connexion réussie !");
        navigate("/");
      }
    } else {
      if (!fullName.trim()) {
        toast.error("Veuillez entrer votre nom complet");
        setLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        toast.error("Les mots de passe ne correspondent pas");
        setLoading(false);
        return;
      }
      const { data, error } = await signUp(email, password, fullName);
      if (error) {
        toast.error(error.message);
      } else if (data?.session) {
        toast.success("Compte créé et connecté !");
        navigate("/");
      } else {
        toast.success("Compte créé ! Vérifiez votre email pour confirmer.");
        setAuthAction({ type: 'signup', email });
      }
    }
    setLoading(false);
  };

  const handleGoogleLogin = async (e: React.MouseEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) {
        console.error("Supabase Google Auth Error:", error);
        toast.error(error.message || "Erreur de connexion avec Google.");
      }
    } catch (err: unknown) {
      console.error("Unexpected Google Auth Error:", err);
      const message = err instanceof Error ? err.message : "Une erreur inattendue s'est produite.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative"
      style={{
        backgroundImage: `url(${gymBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-background/60 backdrop-blur-sm z-0" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 flex justify-center">
            <img
              src={logo}
              alt="GymPulse Logo"
              className="w-56 h-56 rounded-full object-cover border-[2px] border-primary/40 shadow-[0_0_30px_hsla(160,84%,39%,0.3)] glow-primary"
            />
          </div>

          <p className="text-muted-foreground text-sm mt-1">Gestion de salle de sport</p>
        </div>

        {/* Form */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
          {/* 1-Click Recruiter / Demo Access */}
          <div className="mb-5 p-3.5 rounded-xl bg-primary/10 border border-primary/25 space-y-2.5">
            <Button
              type="button"
              onClick={handleDemoAccess}
              className="w-full gradient-primary text-primary-foreground font-semibold shadow-md hover:opacity-95"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Accéder à la Démo Interactive (1 clic)
            </Button>
            <p className="text-[11px] text-center text-muted-foreground">
              {isSupabaseConfigured
                ? "Testez toutes les fonctionnalités immédiatement avec des données préremplies."
                : "Mode Démo autonome activé — aucune configuration requise."}
            </p>
          </div>

          <h2 className="text-xl font-display font-semibold text-foreground mb-5 text-center">
            {isForgotPassword ? "Mot de passe oublié" : isLogin ? "Se connecter" : "Créer un compte"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && !isForgotPassword && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                <Label className="text-muted-foreground text-sm">Nom complet</Label>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="inas Soummar"
                    className="pl-9 bg-secondary/50 border-border/50"
                  />
                </div>
              </motion.div>
            )}

            <div>
              <Label className="text-muted-foreground text-sm">Email</Label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="votre@email.com"
                  className="pl-9 bg-secondary/50 border-border/50"
                  required
                />
              </div>
            </div>

            {!isForgotPassword && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="flex justify-between items-center">
                  <Label className="text-muted-foreground text-sm">Mot de passe</Label>
                  {isLogin && (
                    <button type="button" onClick={() => setIsForgotPassword(true)} className="text-xs text-primary hover:underline">
                      Oublié ?
                    </button>
                  )}
                </div>
                <div className="relative mt-1">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-9 pr-10 bg-secondary/50 border-border/50"
                    required
                    minLength={6}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </motion.div>
            )}

            {!isLogin && !isForgotPassword && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                <Label className="text-muted-foreground text-sm">Confirmer le mot de passe</Label>
                <div className="relative mt-1">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-9 pr-10 bg-secondary/50 border-border/50"
                    required
                    minLength={6}
                  />
                </div>
              </motion.div>
            )}

            <Button
              type="submit"
              className="w-full gradient-primary text-primary-foreground font-semibold"
              disabled={loading}
            >
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {isForgotPassword ? "Envoyer le lien" : isLogin ? "Se connecter" : "Créer le compte"}
            </Button>
          </form>

          {!isForgotPassword && (
            <>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border/50"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background/80 px-2 text-muted-foreground backdrop-blur-sm rounded-md">Ou</span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full bg-secondary/30 border-border/50 hover:bg-secondary/50 font-medium"
                onClick={handleGoogleLogin}
                disabled={loading}
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Continuer avec Google
              </Button>
            </>
          )}

          <div className="mt-5 text-center flex flex-col items-center gap-2">
            {authAction && (
              <div className="w-full mt-2 p-4 rounded-xl border border-primary/20 bg-primary/5 flex flex-col items-center gap-3">
                <p className="text-sm font-medium text-foreground">Vous n'avez pas reçu l'email ?</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleResendEmail}
                  disabled={resendCooldown > 0 || loading}
                  className="w-full text-xs"
                >
                  {resendCooldown > 0 ? `Renvoyer (${resendCooldown}s)` : "Renvoyer l'email de confirmation"}
                </Button>
                <p className="text-[11px] text-muted-foreground w-full text-center">
                  💡 Pensez à vérifier vos courriers indésirables (Spams).
                </p>
              </div>
            )}

            <div className="mt-2 w-full pt-4 border-t border-border/50 flex flex-col items-center gap-3">
              {isForgotPassword ? (
                <button onClick={() => { setIsForgotPassword(false); setAuthAction(null); }} className="text-sm text-muted-foreground flex items-center hover:text-foreground transition-colors">
                  ← Retour à la connexion
                </button>
              ) : (
                <button
                  onClick={() => { setIsLogin(!isLogin); setConfirmPassword(""); setAuthAction(null); }}
                  className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
                >
                  {isLogin ? "Pas encore de compte ? Créer un compte" : "Déjà un compte ? Se connecter"}
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Auth;
