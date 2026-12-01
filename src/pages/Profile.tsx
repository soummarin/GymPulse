import { useState, useEffect } from "react";
import {
  User,
  Mail,
  Shield,
  Building,
  Lock,
  Save,
  CheckCircle2,
  KeyRound,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Sparkles,
  MapPin,
  Calendar,
  RotateCcw
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import { isDemoMode, resetDemoDatabase } from "@/lib/demo-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "next-themes";
import { toast } from "sonner";

interface GymSettings {
  gymName: string;
  address: string;
  city: string;
  phone: string;
  contactEmail: string;
  capacity: number;
}

const defaultGymSettings: GymSettings = {
  gymName: "GymPulse Pro Fitness",
  address: "123 Avenue des Sports, Hydra",
  city: "Alger, Algérie",
  phone: "+213 555 12 34 56",
  contactEmail: "contact@gympulse.dz",
  capacity: 250,
};

const Profile = () => {
  const { user, isDemo } = useAuth();
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();

  // Profile Form State
  const [fullName, setFullName] = useState(() => {
    return user?.user_metadata?.full_name || localStorage.getItem("gympulse_admin_name") || "Gérant GymPulse";
  });
  const [email] = useState(user?.email || "admin@gympulse.dz");
  const [phone, setPhone] = useState(() => {
    return user?.user_metadata?.phone || localStorage.getItem("gympulse_admin_phone") || "+213 550 00 11 22";
  });
  const [role, setRole] = useState(() => {
    return localStorage.getItem("gympulse_admin_role") || "Propriétaire & Directeur Général";
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Gym Settings Form State
  const [gymSettings, setGymSettings] = useState<GymSettings>(() => {
    const saved = localStorage.getItem("gympulse_settings");
    return saved ? JSON.parse(saved) : defaultGymSettings;
  });
  const [savingGym, setSavingGym] = useState(false);

  // Security Form State
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Preferences State
  const [autoPrintInvoice, setAutoPrintInvoice] = useState(() => {
    return localStorage.getItem("gympulse_pref_autoprint") === "true";
  });
  const [emailAlerts, setEmailAlerts] = useState(() => {
    return localStorage.getItem("gympulse_pref_email_alerts") !== "false";
  });

  useEffect(() => {
    if (user?.user_metadata?.full_name) {
      setFullName(user.user_metadata.full_name);
    }
  }, [user]);

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      localStorage.setItem("gympulse_admin_name", fullName);
      localStorage.setItem("gympulse_admin_phone", phone);
      localStorage.setItem("gympulse_admin_role", role);

      if (user && !isDemoMode() && isSupabaseConfigured) {
        await supabase.auth.updateUser({
          data: {
            full_name: fullName,
            phone: phone,
            role: role,
          },
        });
      }
      window.dispatchEvent(new Event("gympulse:profile-updated"));
      toast.success("Profil administrateur mis à jour avec succès !");
    } catch (err: unknown) {
      console.warn("Could not sync with Supabase auth:", err);
      window.dispatchEvent(new Event("gympulse:profile-updated"));
      toast.success("Profil sauvegardé localement !");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveGymSettings = () => {
    setSavingGym(true);
    localStorage.setItem("gympulse_settings", JSON.stringify(gymSettings));
    setTimeout(() => {
      setSavingGym(false);
      toast.success("Informations de la salle enregistrées !");
    }, 300);
  };

  const handleUpdatePassword = async () => {
    if (!newPassword) {
      toast.error("Veuillez saisir un nouveau mot de passe");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Le mot de passe doit comporter au moins 6 caractères");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Les deux mots de passe ne correspondent pas");
      return;
    }

    setUpdatingPassword(true);
    try {
      if (isDemoMode() || !isSupabaseConfigured) {
        toast.success("Mot de passe mis à jour (Mode Démo) !");
        setNewPassword("");
        setConfirmPassword("");
        return;
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      toast.success("Mot de passe mis à jour avec succès !");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erreur lors du changement de mot de passe";
      toast.error(message);
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleToggleAutoPrint = (val: boolean) => {
    setAutoPrintInvoice(val);
    localStorage.setItem("gympulse_pref_autoprint", String(val));
    toast.success(val ? "Impression automatique activée" : "Impression automatique désactivée");
  };

  const handleToggleEmailAlerts = (val: boolean) => {
    setEmailAlerts(val);
    localStorage.setItem("gympulse_pref_email_alerts", String(val));
    toast.success(val ? "Alertes email activées" : "Alertes email désactivées");
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "GP";
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Header Banner */}
      <div className="glass-card rounded-2xl p-6 border border-border/50 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10 pointer-events-none" />
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className="h-20 w-20 rounded-2xl gradient-primary flex items-center justify-center text-primary-foreground font-bold text-2xl shadow-lg ring-4 ring-primary/20 shrink-0">
            {getInitials(fullName)}
          </div>
          <div className="flex-1 text-center sm:text-left space-y-1">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 justify-center sm:justify-start">
              <h1 className="text-2xl font-display font-bold text-foreground">{fullName}</h1>
              <Badge className="bg-primary/10 text-primary border-primary/20 w-fit mx-auto sm:mx-0">
                <Shield className="h-3 w-3 mr-1" /> Administrateur Principal
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground flex items-center justify-center sm:justify-start gap-1.5">
              <Mail className="h-3.5 w-3.5" /> {email}
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 pt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Building className="h-3.5 w-3.5 text-primary" /> {gymSettings.gymName}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-primary" /> {gymSettings.city}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-primary" /> Inscrit en 2026
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Section */}
      <Tabs defaultValue="account" className="space-y-4">
        <TabsList className="bg-secondary/50 border border-border/50 grid grid-cols-2 md:grid-cols-4 w-full h-auto p-1">
          <TabsTrigger value="account" className="py-2.5 data-[state=active]:bg-primary/10 data-[state=active]:text-primary font-medium text-xs sm:text-sm">
            <User className="h-4 w-4 mr-1.5" /> Compte Admin
          </TabsTrigger>
          <TabsTrigger value="gym" className="py-2.5 data-[state=active]:bg-primary/10 data-[state=active]:text-primary font-medium text-xs sm:text-sm">
            <Building className="h-4 w-4 mr-1.5" /> Établissement
          </TabsTrigger>
          <TabsTrigger value="security" className="py-2.5 data-[state=active]:bg-primary/10 data-[state=active]:text-primary font-medium text-xs sm:text-sm">
            <Lock className="h-4 w-4 mr-1.5" /> Sécurité
          </TabsTrigger>
          <TabsTrigger value="preferences" className="py-2.5 data-[state=active]:bg-primary/10 data-[state=active]:text-primary font-medium text-xs sm:text-sm">
            <Sparkles className="h-4 w-4 mr-1.5" /> Préférences
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Account */}
        <TabsContent value="account">
          <div className="glass-card rounded-2xl p-6 border border-border/50 space-y-5">
            <div>
              <h2 className="text-lg font-display font-bold text-foreground">Coordonnées du Profil</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Ces informations identifient le gestionnaire du complexe sportif.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs text-muted-foreground">Nom complet</Label>
                <Input
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Ex: Karim Benali"
                  className="mt-1 bg-secondary/50 border-border/50"
                />
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Adresse Email (Identifiant)</Label>
                <Input
                  value={email}
                  disabled
                  className="mt-1 bg-secondary/30 border-border/40 opacity-70 cursor-not-allowed font-mono text-xs"
                />
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Numéro de téléphone</Label>
                <Input
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+213 5XX XX XX XX"
                  className="mt-1 bg-secondary/50 border-border/50"
                />
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Fonction / Titre</Label>
                <Input
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  placeholder="Ex: Gérant & Propriétaire"
                  className="mt-1 bg-secondary/50 border-border/50"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                className="gradient-primary text-primary-foreground font-semibold"
                onClick={handleSaveProfile}
                disabled={savingProfile}
              >
                <Save className="h-4 w-4 mr-1.5" />
                {savingProfile ? "Enregistrement..." : "Enregistrer les modifications"}
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Tab 2: Gym Settings */}
        <TabsContent value="gym">
          <div className="glass-card rounded-2xl p-6 border border-border/50 space-y-5">
            <div>
              <h2 className="text-lg font-display font-bold text-foreground">Paramètres de la Salle de Sport</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Ces détails apparaîtront sur les factures PDF et les exports.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs text-muted-foreground">Nom de la salle</Label>
                <Input
                  value={gymSettings.gymName}
                  onChange={e => setGymSettings(p => ({ ...p, gymName: e.target.value }))}
                  className="mt-1 bg-secondary/50 border-border/50"
                />
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Email de contact officiel</Label>
                <Input
                  value={gymSettings.contactEmail}
                  onChange={e => setGymSettings(p => ({ ...p, contactEmail: e.target.value }))}
                  className="mt-1 bg-secondary/50 border-border/50"
                />
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Adresse complète</Label>
                <Input
                  value={gymSettings.address}
                  onChange={e => setGymSettings(p => ({ ...p, address: e.target.value }))}
                  className="mt-1 bg-secondary/50 border-border/50"
                />
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Ville / Wilaya</Label>
                <Input
                  value={gymSettings.city}
                  onChange={e => setGymSettings(p => ({ ...p, city: e.target.value }))}
                  className="mt-1 bg-secondary/50 border-border/50"
                />
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Téléphone d'accueil</Label>
                <Input
                  value={gymSettings.phone}
                  onChange={e => setGymSettings(p => ({ ...p, phone: e.target.value }))}
                  className="mt-1 bg-secondary/50 border-border/50"
                />
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Capacité maximale d'adhérents</Label>
                <Input
                  type="number"
                  value={gymSettings.capacity}
                  onChange={e => setGymSettings(p => ({ ...p, capacity: Number(e.target.value) }))}
                  className="mt-1 bg-secondary/50 border-border/50"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-primary/5 border border-primary/20 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Devise principale du système :</span>
              <span className="font-bold text-primary text-sm">Dinar Algérien (DA)</span>
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                className="gradient-primary text-primary-foreground font-semibold"
                onClick={handleSaveGymSettings}
                disabled={savingGym}
              >
                <Save className="h-4 w-4 mr-1.5" />
                {savingGym ? "Enregistrement..." : "Sauvegarder l'établissement"}
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Tab 3: Security */}
        <TabsContent value="security">
          <div className="glass-card rounded-2xl p-6 border border-border/50 space-y-6">
            <div>
              <h2 className="text-lg font-display font-bold text-foreground">Sécurité & Authentification</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Mettez à jour vos identifiants d'accès au panneau d'administration.</p>
            </div>

            <div className="space-y-4 max-w-md">
              <div>
                <Label className="text-xs text-muted-foreground">Nouveau mot de passe</Label>
                <div className="relative mt-1">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 caractères"
                    className="pr-10 bg-secondary/50 border-border/50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Confirmer le nouveau mot de passe</Label>
                <Input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Retapez le mot de passe"
                  className="mt-1 bg-secondary/50 border-border/50"
                />
              </div>

              <Button
                className="gradient-primary text-primary-foreground font-semibold w-full sm:w-auto"
                onClick={handleUpdatePassword}
                disabled={updatingPassword}
              >
                <KeyRound className="h-4 w-4 mr-1.5" />
                {updatingPassword ? "Mise à jour..." : "Modifier le mot de passe"}
              </Button>
            </div>

            <div className="border-t border-border/40 pt-4 space-y-3">
              <h3 className="text-sm font-semibold text-foreground">Statut de la session actuelle</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-secondary/30 border border-border/40 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                  <div>
                    <p className="font-semibold text-foreground">Compte authentifié</p>
                    <p className="text-muted-foreground">Session chiffrée avec Supabase Auth</p>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-secondary/30 border border-border/40 flex items-center gap-2">
                  <Shield className="h-4 w-4 text-primary shrink-0" />
                  <div>
                    <p className="font-semibold text-foreground">Protection Row Level Security (RLS)</p>
                    <p className="text-muted-foreground">Accès protégé aux données</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Tab 4: Preferences */}
        <TabsContent value="preferences">
          <div className="glass-card rounded-2xl p-6 border border-border/50 space-y-5">
            <div>
              <h2 className="text-lg font-display font-bold text-foreground">Préférences de l'Application</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Personnalisez votre confort visuel et vos automatisations quotidiennes.</p>
            </div>

            <div className="space-y-4 divide-y divide-border/40">
              <div className="flex items-center justify-between pt-2">
                <div>
                  <p className="text-sm font-semibold text-foreground">Thème de l'interface</p>
                  <p className="text-xs text-muted-foreground">Basculez entre le mode sombre et le mode clair pour l'ensemble du SaaS.</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant={theme === "light" ? "default" : "outline"}
                    size="sm"
                    className="h-8 text-xs"
                    onClick={() => setTheme("light")}
                  >
                    <Sun className="h-3.5 w-3.5 mr-1 text-amber-500" /> Clair
                  </Button>
                  <Button
                    variant={theme === "dark" ? "default" : "outline"}
                    size="sm"
                    className="h-8 text-xs"
                    onClick={() => setTheme("dark")}
                  >
                    <Moon className="h-3.5 w-3.5 mr-1 text-primary" /> Sombre
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4">
                <div>
                  <p className="text-sm font-semibold text-foreground">Impression automatique des factures</p>
                  <p className="text-xs text-muted-foreground">Ouvrir l'aperçu PDF immédiatement après la validation d'un paiement ou abonnement.</p>
                </div>
                <Switch
                  checked={autoPrintInvoice}
                  onCheckedChange={handleToggleAutoPrint}
                />
              </div>

              <div className="flex items-center justify-between pt-4">
                <div>
                  <p className="text-sm font-semibold text-foreground">Alertes et notifications d'expiration</p>
                  <p className="text-xs text-muted-foreground">Activer le rappel automatique pour les adhérents dont l'abonnement expire sous 5 jours.</p>
                </div>
                <Switch
                  checked={emailAlerts}
                  onCheckedChange={handleToggleEmailAlerts}
                />
              </div>

              {isDemo && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Réinitialiser les données de démonstration</p>
                    <p className="text-xs text-muted-foreground">Restaurer les membres, paiements, abonnements et présences d'origine.</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      resetDemoDatabase();
                      queryClient.invalidateQueries();
                      toast.success("Données de démonstration restaurées !");
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5 mr-1.5" /> Réinitialiser la démo
                  </Button>
                </div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Profile;
