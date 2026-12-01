import { useState, useEffect } from "react";
import { Calendar, Clock, MapPin, User, Plus, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMembers } from "@/hooks/useMembers";
import { useTrainers } from "@/hooks/useTrainers";
import { toast } from "sonner";

interface ClassItem {
  id: string;
  day: string;
  title: string;
  instructor: string;
  time: string;
  capacity: number;
  enrolled: number;
  enrolledMembers?: { id: string; name: string }[];
  room: string;
  color: string;
  category: string;
}

const defaultClasses: ClassItem[] = [
  // Lundi
  { id: "c1", day: "Lundi", title: "Yoga Vinyasa", instructor: "Amina Hadj", time: "08:00 - 09:00", capacity: 15, enrolled: 12, room: "Studio A", color: "border-teal-500/30 text-teal-500 bg-teal-500/10", category: "Bien-être" },
  { id: "c2", day: "Lundi", title: "CrossFit WOD", instructor: "Karim Benali", time: "10:00 - 11:00", capacity: 20, enrolled: 20, room: "Zone B", color: "border-red-500/30 text-red-500 bg-red-500/10", category: "Force" },
  { id: "c3", day: "Lundi", title: "Spinning Intensif", instructor: "Yacine Mebarki", time: "12:30 - 13:15", capacity: 25, enrolled: 18, room: "Salle Vélo", color: "border-blue-500/30 text-blue-500 bg-blue-500/10", category: "Cardio" },
  { id: "c4", day: "Lundi", title: "Pilates Gainage", instructor: "Amina Hadj", time: "17:00 - 18:00", capacity: 15, enrolled: 8, room: "Studio A", color: "border-purple-500/30 text-purple-500 bg-purple-500/10", category: "Renforcement" },
  { id: "c5", day: "Lundi", title: "Zumba Fitness", instructor: "Sarah Lahlou", time: "18:30 - 19:30", capacity: 30, enrolled: 28, room: "Studio Principal", color: "border-orange-500/30 text-orange-500 bg-orange-500/10", category: "Danse" },
  { id: "c6", day: "Lundi", title: "Boxe Anglaise", instructor: "Karim Benali", time: "19:30 - 20:30", capacity: 16, enrolled: 14, room: "Ring & Sacs", color: "border-rose-500/30 text-rose-500 bg-rose-500/10", category: "Combat" },

  // Mardi
  { id: "c7", day: "Mardi", title: "HIIT Tabata", instructor: "Yacine Mebarki", time: "09:00 - 10:00", capacity: 18, enrolled: 15, room: "Zone B", color: "border-amber-500/30 text-amber-500 bg-amber-500/10", category: "Cardio" },
  { id: "c8", day: "Mardi", title: "Musculation Hypertrophie", instructor: "Karim Benali", time: "14:00 - 15:30", capacity: 12, enrolled: 11, room: "Plateau Poids", color: "border-red-500/30 text-red-500 bg-red-500/10", category: "Force" },
  { id: "c9", day: "Mardi", title: "Stretching & Mobilité", instructor: "Amina Hadj", time: "18:00 - 19:00", capacity: 20, enrolled: 10, room: "Studio A", color: "border-teal-500/30 text-teal-500 bg-teal-500/10", category: "Bien-être" },

  // Mercredi
  { id: "c10", day: "Mercredi", title: "Body Pump", instructor: "Sarah Lahlou", time: "08:30 - 09:30", capacity: 20, enrolled: 19, room: "Studio Principal", color: "border-indigo-500/30 text-indigo-500 bg-indigo-500/10", category: "Renforcement" },
  { id: "c11", day: "Mercredi", title: "Cardio Boxing", instructor: "Karim Benali", time: "17:30 - 18:30", capacity: 16, enrolled: 16, room: "Ring & Sacs", color: "border-rose-500/30 text-rose-500 bg-rose-500/10", category: "Combat" },
  { id: "c12", day: "Mercredi", title: "Indoor Cycling RPM", instructor: "Yacine Mebarki", time: "19:00 - 20:00", capacity: 25, enrolled: 22, room: "Salle Vélo", color: "border-blue-500/30 text-blue-500 bg-blue-500/10", category: "Cardio" },

  // Jeudi
  { id: "c13", day: "Jeudi", title: "Cross-Training Force", instructor: "Karim Benali", time: "10:00 - 11:15", capacity: 15, enrolled: 13, room: "Zone B", color: "border-red-500/30 text-red-500 bg-red-500/10", category: "Force" },
  { id: "c14", day: "Jeudi", title: "Yoga Ashtanga", instructor: "Amina Hadj", time: "18:00 - 19:15", capacity: 15, enrolled: 14, room: "Studio A", color: "border-teal-500/30 text-teal-500 bg-teal-500/10", category: "Bien-être" },

  // Vendredi
  { id: "c15", day: "Vendredi", title: "Bootcamp Intense", instructor: "Yacine Mebarki", time: "08:00 - 09:15", capacity: 25, enrolled: 21, room: "Studio Principal", color: "border-emerald-500/30 text-emerald-500 bg-emerald-500/10", category: "Cardio" },
  { id: "c16", day: "Vendredi", title: "Kettlebell & Core", instructor: "Karim Benali", time: "16:30 - 17:30", capacity: 18, enrolled: 12, room: "Zone B", color: "border-amber-500/30 text-amber-500 bg-amber-500/10", category: "Force" },

  // Samedi
  { id: "c17", day: "Samedi", title: "Full Body Blast", instructor: "Sarah Lahlou", time: "10:00 - 11:30", capacity: 30, enrolled: 29, room: "Studio Principal", color: "border-orange-500/30 text-orange-500 bg-orange-500/10", category: "Renforcement" },
  { id: "c18", day: "Samedi", title: "Spinning & Beats", instructor: "Yacine Mebarki", time: "14:00 - 15:00", capacity: 25, enrolled: 25, room: "Salle Vélo", color: "border-blue-500/30 text-blue-500 bg-blue-500/10", category: "Cardio" },

  // Dimanche
  { id: "c19", day: "Dimanche", title: "Yoga Doux & Méditation", instructor: "Amina Hadj", time: "10:00 - 11:30", capacity: 20, enrolled: 16, room: "Studio A", color: "border-teal-500/30 text-teal-500 bg-teal-500/10", category: "Bien-être" },
];

const days = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

const categoryColors: Record<string, string> = {
  "Force": "border-red-500/30 text-red-500 bg-red-500/10",
  "Cardio": "border-blue-500/30 text-blue-500 bg-blue-500/10",
  "Bien-être": "border-teal-500/30 text-teal-500 bg-teal-500/10",
  "Renforcement": "border-purple-500/30 text-purple-500 bg-purple-500/10",
  "Combat": "border-rose-500/30 text-rose-500 bg-rose-500/10",
  "Danse": "border-orange-500/30 text-orange-500 bg-orange-500/10",
};

const Classes = () => {
  const [classesList, setClassesList] = useState<ClassItem[]>(() => {
    const saved = localStorage.getItem("gympulse_classes");
    return saved ? JSON.parse(saved) : defaultClasses;
  });

  const [selectedDay, setSelectedDay] = useState(days[0]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [enrollDialogClass, setEnrollDialogClass] = useState<ClassItem | null>(null);
  const [enrollingMemberId, setEnrollingMemberId] = useState("");

  const { data: members = [] } = useMembers();
  const { data: trainers = [] } = useTrainers();

  // New Class Form State
  const [newTitle, setNewTitle] = useState("");
  const [newInstructor, setNewInstructor] = useState("");
  const [newDay, setNewDay] = useState(days[0]);
  const [newTime, setNewTime] = useState("18:00 - 19:00");
  const [newRoom, setNewRoom] = useState("Studio A");
  const [newCapacity, setNewCapacity] = useState(20);
  const [newCategory, setNewCategory] = useState("Force");

  useEffect(() => {
    localStorage.setItem("gympulse_classes", JSON.stringify(classesList));
  }, [classesList]);

  const handleAddClass = () => {
    if (!newTitle.trim()) {
      toast.error("Le titre du cours est obligatoire");
      return;
    }
    const instructor = newInstructor.trim() || (trainers[0]?.name ?? "Coach GymPulse");
    const color = categoryColors[newCategory] || categoryColors["Force"];

    const created: ClassItem = {
      id: `cls_${Date.now()}`,
      day: newDay,
      title: newTitle.trim(),
      instructor,
      time: newTime,
      capacity: Number(newCapacity) || 15,
      enrolled: 0,
      room: newRoom,
      color,
      category: newCategory,
    };

    setClassesList(prev => [created, ...prev]);
    setShowAddDialog(false);
    setSelectedDay(newDay);
    setNewTitle("");
    toast.success(`Séance "${newTitle}" ajoutée le ${newDay} !`);
  };

  const handleEnrollMember = () => {
    if (!enrollDialogClass || !enrollingMemberId) {
      toast.error("Veuillez sélectionner un membre");
      return;
    }
    if (enrollDialogClass.enrolled >= enrollDialogClass.capacity) {
      toast.error("Ce cours est déjà complet !");
      return;
    }

    const member = members.find(m => m.id === enrollingMemberId);
    const alreadyEnrolled = enrollDialogClass.enrolledMembers?.some(m => m.id === enrollingMemberId);
    if (alreadyEnrolled) {
      toast.error(`${member?.name ?? "Ce membre"} est déjà inscrit(e) à cette séance.`);
      return;
    }

    setClassesList(prev => prev.map(c => {
      if (c.id === enrollDialogClass.id) {
        const updatedList = [...(c.enrolledMembers || []), { id: enrollingMemberId, name: member?.name ?? "Membre" }];
        return { ...c, enrolled: c.enrolled + 1, enrolledMembers: updatedList };
      }
      return c;
    }));

    toast.success(`${member?.name ?? "Membre"} inscrit(e) à ${enrollDialogClass.title} !`);
    setEnrollDialogClass(null);
    setEnrollingMemberId("");
  };

  const handleUnenrollMember = (classId: string, memberId: string) => {
    setClassesList(prev => prev.map(c => {
      if (c.id === classId) {
        return {
          ...c,
          enrolled: Math.max(0, c.enrolled - 1),
          enrolledMembers: (c.enrolledMembers || []).filter(m => m.id !== memberId),
        };
      }
      return c;
    }));
    toast.success("Inscription retirée.");
  };

  const handleDeleteClass = (cls: ClassItem) => {
    setClassesList(prev => prev.filter(c => c.id !== cls.id));
    toast.success(`Séance "${cls.title}" supprimée.`);
  };

  // Filter classes by Day + Search + Category
  const filteredClasses = classesList.filter(c => {
    const matchesDay = c.day === selectedDay;
    const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
                          c.instructor.toLowerCase().includes(search.toLowerCase()) ||
                          c.room.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "all" || c.category === selectedCategory;
    return matchesDay && matchesSearch && matchesCategory;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-foreground">Planning des Cours</h1>
          <p className="text-muted-foreground text-sm mt-1">Gérez les séances collectives, horaires, salles et inscriptions en direct.</p>
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button className="gradient-primary text-primary-foreground">
                <Plus className="h-4 w-4 mr-1.5" /> Nouveau cours
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-md">
              <DialogHeader>
                <DialogTitle className="font-display">Ajouter une séance collective</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div>
                  <Label className="text-xs text-muted-foreground">Titre du cours</Label>
                  <Input
                    placeholder="Ex: HIIT Brûle-graisses"
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    className="mt-1 bg-secondary/50"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Jour</Label>
                    <Select value={newDay} onValueChange={setNewDay}>
                      <SelectTrigger className="mt-1 bg-secondary/50"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {days.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Catégorie</Label>
                    <Select value={newCategory} onValueChange={setNewCategory}>
                      <SelectTrigger className="mt-1 bg-secondary/50"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.keys(categoryColors).map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Horaire</Label>
                    <Input
                      placeholder="18:00 - 19:00"
                      value={newTime}
                      onChange={e => setNewTime(e.target.value)}
                      className="mt-1 bg-secondary/50"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Capacité maximale</Label>
                    <Input
                      type="number"
                      min={1}
                      value={newCapacity}
                      onChange={e => setNewCapacity(Number(e.target.value))}
                      className="mt-1 bg-secondary/50"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Coach / Instructeur</Label>
                    <Select value={newInstructor} onValueChange={setNewInstructor}>
                      <SelectTrigger className="mt-1 bg-secondary/50">
                        <SelectValue placeholder="Choisir un coach" />
                      </SelectTrigger>
                      <SelectContent>
                        {trainers.map(t => <SelectItem key={t.id} value={t.name}>{t.name}</SelectItem>)}
                        <SelectItem value="Sarah Lahlou">Sarah Lahlou</SelectItem>
                        <SelectItem value="Coach Invité">Coach Invité</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Salle</Label>
                    <Select value={newRoom} onValueChange={setNewRoom}>
                      <SelectTrigger className="mt-1 bg-secondary/50"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Studio A">Studio A</SelectItem>
                        <SelectItem value="Studio Principal">Studio Principal</SelectItem>
                        <SelectItem value="Zone B">Zone B</SelectItem>
                        <SelectItem value="Salle Vélo">Salle Vélo</SelectItem>
                        <SelectItem value="Ring & Sacs">Ring & Sacs</SelectItem>
                        <SelectItem value="Plateau Poids">Plateau Poids</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button className="w-full gradient-primary text-primary-foreground mt-2" onClick={handleAddClass}>
                  Ajouter au planning
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Days Tabs */}
      <div className="flex overflow-x-auto pb-2 gap-2 hide-scrollbar">
        {days.map((day) => {
          const count = classesList.filter(c => c.day === day).length;
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-4 py-2 rounded-xl whitespace-nowrap font-medium text-sm transition-all flex items-center gap-2 ${
                selectedDay === day 
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 glow-primary" 
                  : "bg-secondary/40 text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <span>{day}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${selectedDay === day ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search and Category filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par cours, coach ou salle..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 bg-secondary/50 border-border/50"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-[180px] bg-secondary/50">
            <SelectValue placeholder="Toutes catégories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes catégories</SelectItem>
            {Object.keys(categoryColors).map(cat => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Classes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredClasses.map((cls) => {
          const isFull = cls.enrolled >= cls.capacity;
          const availableSlots = Math.max(0, cls.capacity - cls.enrolled);

          return (
            <div
              key={cls.id}
              className={`p-5 rounded-2xl border ${cls.color} bg-background/50 backdrop-blur-md relative overflow-hidden group hover:scale-[1.01] transition-all duration-200 flex flex-col justify-between`}
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <Badge variant="outline" className="mb-2 text-[10px] tracking-wide uppercase font-semibold">
                      {cls.category}
                    </Badge>
                    <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">
                      {cls.title}
                    </h3>
                    <div className="flex items-center text-muted-foreground text-xs mt-1">
                      <User className="w-3.5 h-3.5 mr-1 text-primary/80" />
                      {cls.instructor}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className={`px-2.5 py-1 rounded-md text-xs font-bold tracking-tight ${isFull ? 'bg-destructive/10 text-destructive border border-destructive/20' : 'bg-primary/10 text-primary border border-primary/20'}`}>
                      {isFull ? 'COMPLET' : `${availableSlots} PLACES`}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      onClick={() => handleDeleteClass(cls)}
                      title="Supprimer cette séance"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2 mt-4">
                  <div className="flex items-center text-xs text-foreground/80">
                    <Clock className="w-3.5 h-3.5 mr-2 text-muted-foreground" />
                    <span className="font-mono">{cls.time}</span>
                  </div>
                  <div className="flex items-center text-xs text-foreground/80">
                    <MapPin className="w-3.5 h-3.5 mr-2 text-muted-foreground" />
                    <span>{cls.room}</span>
                  </div>
                </div>

                {cls.enrolledMembers && cls.enrolledMembers.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {cls.enrolledMembers.map(em => (
                      <span
                        key={em.id}
                        className="inline-flex items-center gap-1 text-[11px] bg-secondary/70 text-foreground px-2 py-0.5 rounded-full"
                      >
                        {em.name.split(" ")[0]}
                        <button
                          type="button"
                          onClick={() => handleUnenrollMember(cls.id, em.id)}
                          className="text-muted-foreground hover:text-destructive"
                          title="Désinscrire"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-border/40">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground">Inscriptions</span>
                  <span className="font-medium text-foreground font-mono">{cls.enrolled} / {cls.capacity}</span>
                </div>
                <div className="w-full bg-secondary rounded-full h-1.5 overflow-hidden mb-3">
                  <div 
                    className={`h-full rounded-full transition-all duration-300 ${isFull ? 'bg-destructive' : 'bg-primary'}`} 
                    style={{ width: `${Math.min(100, (cls.enrolled / cls.capacity) * 100)}%` }}
                  />
                </div>

                <Button
                  size="sm"
                  variant={isFull ? "outline" : "default"}
                  disabled={isFull}
                  onClick={() => setEnrollDialogClass(cls)}
                  className={`w-full text-xs font-semibold ${isFull ? "opacity-50 cursor-not-allowed" : "gradient-primary text-primary-foreground"}`}
                >
                  {isFull ? "Complet" : "Inscrire un membre"}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredClasses.length === 0 && (
        <div className="p-12 text-center border border-dashed border-border/60 rounded-2xl glass-card">
          <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
          <h4 className="font-semibold text-foreground">Aucune séance trouvée pour {selectedDay}</h4>
          <p className="text-xs text-muted-foreground mt-1">Modifiez vos filtres ou ajoutez une nouvelle séance.</p>
        </div>
      )}

      {/* Member Enrollment Dialog */}
      <Dialog open={!!enrollDialogClass} onOpenChange={(open) => !open && setEnrollDialogClass(null)}>
        <DialogContent className="bg-card border-border max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display">Inscrire un membre</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="p-3 rounded-lg bg-secondary/40 text-xs space-y-1">
              <p className="font-semibold text-foreground">{enrollDialogClass?.title}</p>
              <p className="text-muted-foreground">{enrollDialogClass?.day} · {enrollDialogClass?.time} · {enrollDialogClass?.room}</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Choisir le membre</Label>
              <Select value={enrollingMemberId} onValueChange={setEnrollingMemberId}>
                <SelectTrigger className="mt-1 bg-secondary/50">
                  <SelectValue placeholder="Sélectionner un membre" />
                </SelectTrigger>
                <SelectContent>
                  {members.map(m => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.name} ({m.phone})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              className="w-full gradient-primary text-primary-foreground"
              onClick={handleEnrollMember}
              disabled={!enrollingMemberId}
            >
              Confirmer l'inscription
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Classes;
