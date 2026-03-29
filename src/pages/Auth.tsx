import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Dumbbell, Mail, Lock, User, Loader2, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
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

  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let timer: any;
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
          <h2 className="text-xl font-display font-semibold text-foreground mb-6 text-center">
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
                    placeholder="Ahmed Benali"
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
