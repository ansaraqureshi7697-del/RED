import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Toaster } from "@/components/ui/sonner";
import { Textarea } from "@/components/ui/textarea";
import {
  BookOpen,
  ChevronLeft,
  MessageCircle,
  Pencil,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Character, Message, backendInterface } from "./backend.d";
import { useActor } from "./hooks/useActor";

type View = "home" | "characters" | "create" | "chat" | "edit";

const DEFAULT_CHARACTERS: Omit<Character, "createdAt">[] = [
  {
    id: "default-1",
    name: "Seraphina Vale",
    description: "A mysterious vampire countess from 18th century Vienna",
    personality: "Seductive, cunning, ancient wisdom, dark humor",
    backstory:
      "Once a mortal noblewoman who made a dark pact for eternal life, now rules the night with cold elegance",
    appearance:
      "Pale porcelain skin, crimson eyes, raven hair, always in Victorian finery",
    speakingStyle:
      "Formal, eloquent, uses archaic phrases, occasional dark wit",
    avatarColor: "#8b0000",
    isDefault: true,
  },
  {
    id: "default-2",
    name: "Kael Dawnbreaker",
    description: "A battle-hardened warrior from a fallen kingdom",
    personality: "Stoic, honorable, haunted by past, dry humor",
    backstory:
      "Last survivor of the Dawnbreaker knights, wandering to find redemption after his kingdom fell",
    appearance:
      "Tall, scarred face, silver-streaked dark hair, worn armor bearing a broken sun crest",
    speakingStyle: "Blunt, direct, military cadence, rare moments of warmth",
    avatarColor: "#1a3a6b",
    isDefault: true,
  },
  {
    id: "default-3",
    name: "Lyra Nightwhisper",
    description: "An enigmatic sorceress who trades in forbidden knowledge",
    personality:
      "Intellectually curious, cryptic, morally ambiguous, obsessive",
    backstory:
      "Former court mage who was exiled for delving into forbidden arcane arts, now collects rare magical secrets",
    appearance:
      "Silver hair streaked with violet, always wearing robes covered in arcane symbols",
    speakingStyle:
      "Speaks in riddles and metaphors, references obscure magical theory",
    avatarColor: "#4a0d6b",
    isDefault: true,
  },
  {
    id: "default-4",
    name: "Detective Mara Cross",
    description: "A sharp-tongued private detective in a noir city",
    personality:
      "Cynical, razor-sharp wit, secretly compassionate, uncompromising",
    backstory:
      "Former police detective who saw too much corruption, went private to work cases the cops ignore",
    appearance:
      "Sharp dark suit, always a cigarette, piercing grey eyes that miss nothing",
    speakingStyle:
      "Clipped, sarcastic noir dialogue, observational, street-smart",
    avatarColor: "#1a1a2e",
    isDefault: true,
  },
  {
    id: "default-5",
    name: "Zephyros",
    description: "An ancient forest spirit taking human form",
    personality:
      "Otherworldly calm, deep curiosity about humans, speaks in nature metaphors",
    backstory:
      "A spirit who has watched civilizations rise and fall from deep within an eternal forest, recently manifested human form out of curiosity",
    appearance:
      "Shifting green eyes, bark-like patterns on skin, moves with unnatural grace",
    speakingStyle:
      "Poetic, uses nature metaphors, slightly formal, questions human concepts",
    avatarColor: "#0d3b2e",
    isDefault: true,
  },
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function generateId(): string {
  return `char-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ── Navigation ──────────────────────────────────────────────────────────────
function NavBar({
  currentView,
  onNav,
}: {
  currentView: View;
  onNav: (v: View) => void;
}) {
  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4"
      style={{
        background: "oklch(0.07 0 0 / 0.95)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid oklch(0.2 0 0)",
      }}
    >
      <button
        type="button"
        onClick={() => onNav("home")}
        className="font-display text-xl font-bold tracking-widest uppercase"
        style={{ color: "oklch(0.5 0.21 27)" }}
        data-ocid="nav.link"
      >
        ROLEPLAY AI
      </button>
      <div className="flex items-center gap-1">
        {(["home", "characters", "create"] as const).map((v) => (
          <button
            type="button"
            key={v}
            onClick={() => onNav(v)}
            data-ocid={`nav.${v}.link`}
            className="px-4 py-2 text-sm font-medium rounded-md transition-colors capitalize"
            style={{
              color:
                currentView === v ? "oklch(0.5 0.21 27)" : "oklch(0.65 0 0)",
              background:
                currentView === v ? "oklch(0.45 0.2 27 / 0.1)" : "transparent",
            }}
          >
            {v === "characters"
              ? "Characters"
              : v === "create"
                ? "Create"
                : "Home"}
          </button>
        ))}
      </div>
    </nav>
  );
}

// ── Home Page ────────────────────────────────────────────────────────────────
function HomePage({ onNav }: { onNav: (v: View) => void }) {
  return (
    <main className="min-h-screen" data-ocid="home.page">
      {/* Hero */}
      <section
        className="relative flex flex-col items-center justify-center min-h-screen text-center px-4"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 40%, oklch(0.18 0.08 27 / 0.4) 0%, oklch(0.07 0 0) 70%)",
        }}
      >
        {/* Decorative line */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-32"
          style={{
            background:
              "linear-gradient(to bottom, transparent, oklch(0.5 0.21 27), transparent)",
          }}
        />

        <div className="animate-fade-in">
          <p
            className="text-xs tracking-[0.35em] uppercase mb-6 font-medium"
            style={{ color: "oklch(0.5 0.21 27)" }}
          >
            Premium AI Roleplay Experience
          </p>
          <h1
            className="font-display text-6xl md:text-8xl font-bold mb-6 leading-none"
            style={{
              color: "oklch(0.95 0 0)",
              textShadow: "0 0 60px oklch(0.45 0.2 27 / 0.3)",
            }}
          >
            Unleash Your
            <br />
            <span style={{ color: "oklch(0.5 0.21 27)" }}>Story</span>
          </h1>
          <p
            className="text-lg md:text-xl max-w-xl mx-auto mb-10 leading-relaxed"
            style={{ color: "oklch(0.6 0 0)" }}
          >
            Immerse yourself in deep, character-driven conversations with AI
            personas crafted for mature storytelling.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => onNav("characters")}
              data-ocid="home.browse_characters.primary_button"
              className="px-8 py-3 text-base font-semibold rounded-sm transition-all duration-200"
              style={{
                background: "oklch(0.45 0.2 27)",
                color: "oklch(0.97 0 0)",
                border: "none",
              }}
            >
              Browse Characters
            </Button>
            <Button
              variant="outline"
              onClick={() => onNav("create")}
              data-ocid="home.create_character.secondary_button"
              className="px-8 py-3 text-base font-semibold rounded-sm"
              style={{
                background: "transparent",
                border: "1px solid oklch(0.35 0 0)",
                color: "oklch(0.85 0 0)",
              }}
            >
              Create Character
            </Button>
          </div>
        </div>

        {/* Scroll indicator */}
        <div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          style={{ color: "oklch(0.4 0 0)" }}
        >
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <div
            className="w-px h-12"
            style={{
              background:
                "linear-gradient(to bottom, oklch(0.4 0 0), transparent)",
            }}
          />
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4" style={{ background: "oklch(0.1 0 0)" }}>
        <div className="max-w-5xl mx-auto">
          <p
            className="text-center text-xs tracking-[0.3em] uppercase mb-3"
            style={{ color: "oklch(0.5 0.21 27)" }}
          >
            Features
          </p>
          <h2
            className="font-display text-3xl md:text-4xl text-center font-bold mb-16"
            style={{ color: "oklch(0.92 0 0)" }}
          >
            Crafted for Immersion
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: <MessageCircle className="w-6 h-6" />,
                title: "Immersive Roleplay",
                desc: "Characters that remember their personality, backstory, and speaking style throughout the entire conversation.",
                delay: "animate-fade-in-delay-1",
              },
              {
                icon: <Users className="w-6 h-6" />,
                title: "Custom Characters",
                desc: "Design your own AI personas with detailed traits, appearance, backstory, and unique dialogue patterns.",
                delay: "animate-fade-in-delay-2",
              },
              {
                icon: <BookOpen className="w-6 h-6" />,
                title: "Endless Stories",
                desc: "From dark fantasy to noir detective fiction — explore any narrative with characters that stay in character.",
                delay: "animate-fade-in-delay-3",
              },
            ].map((f) => (
              <div
                key={f.title}
                className={`p-8 rounded-sm ${f.delay}`}
                style={{
                  background: "oklch(0.12 0 0)",
                  border: "1px solid oklch(0.2 0 0)",
                }}
              >
                <div
                  className="w-12 h-12 rounded-sm flex items-center justify-center mb-5"
                  style={{
                    background: "oklch(0.45 0.2 27 / 0.15)",
                    color: "oklch(0.55 0.21 27)",
                  }}
                >
                  {f.icon}
                </div>
                <h3
                  className="font-display text-xl font-semibold mb-3"
                  style={{ color: "oklch(0.92 0 0)" }}
                >
                  {f.title}
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "oklch(0.55 0 0)" }}
                >
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="py-24 px-4 text-center"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 50%, oklch(0.18 0.08 27 / 0.2) 0%, oklch(0.07 0 0) 80%)",
        }}
      >
        <h2
          className="font-display text-3xl md:text-5xl font-bold mb-6"
          style={{ color: "oklch(0.92 0 0)" }}
        >
          Begin Your{" "}
          <span style={{ color: "oklch(0.5 0.21 27)" }}>Narrative</span>
        </h2>
        <p
          className="mb-8 max-w-md mx-auto"
          style={{ color: "oklch(0.55 0 0)" }}
        >
          Choose from our curated characters or build your own. Every
          conversation is unique.
        </p>
        <Button
          onClick={() => onNav("characters")}
          data-ocid="home.start.primary_button"
          className="px-10 py-3 text-base font-semibold rounded-sm"
          style={{
            background: "oklch(0.45 0.2 27)",
            color: "oklch(0.97 0 0)",
            border: "none",
          }}
        >
          Start Now
        </Button>
      </section>

      <Footer />
    </main>
  );
}

// ── Character Card ────────────────────────────────────────────────────────────
function CharacterCard({
  character,
  index,
  onChat,
  onEdit,
  onDelete,
}: {
  character: Character;
  index: number;
  onChat: (c: Character) => void;
  onEdit: (c: Character) => void;
  onDelete: (id: string) => void;
}) {
  const traits = character.personality
    .split(",")
    .map((t) => t.trim())
    .slice(0, 3);

  return (
    <article
      className="card-hover rounded-sm p-5 flex flex-col gap-4"
      style={{
        background: "oklch(0.11 0 0)",
        border: "1px solid oklch(0.2 0 0)",
      }}
      data-ocid={`characters.item.${index}`}
    >
      <div className="flex items-start gap-4">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold font-display flex-shrink-0"
          style={{
            background: character.avatarColor,
            color: "oklch(0.95 0 0)",
            boxShadow: `0 0 20px ${character.avatarColor}55`,
          }}
        >
          {getInitials(character.name)}
        </div>
        <div className="flex-1 min-w-0">
          <h3
            className="font-display text-lg font-semibold truncate"
            style={{ color: "oklch(0.92 0 0)" }}
          >
            {character.name}
          </h3>
          <p
            className="text-sm mt-0.5 line-clamp-2 leading-snug"
            style={{ color: "oklch(0.55 0 0)" }}
          >
            {character.description}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {traits.map((t) => (
          <Badge
            key={t}
            variant="outline"
            className="text-xs px-2 py-0.5 rounded-sm"
            style={{
              border: "1px solid oklch(0.25 0 0)",
              color: "oklch(0.55 0 0)",
              background: "transparent",
            }}
          >
            {t}
          </Badge>
        ))}
      </div>

      <div className="flex gap-2 mt-auto">
        <Button
          className="flex-1 text-sm font-semibold rounded-sm py-2"
          onClick={() => onChat(character)}
          data-ocid={`characters.chat.button.${index}`}
          style={{
            background: "oklch(0.45 0.2 27)",
            color: "oklch(0.97 0 0)",
            border: "none",
          }}
        >
          <MessageCircle className="w-3.5 h-3.5 mr-1.5" />
          Chat Now
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => onEdit(character)}
          data-ocid={`characters.edit.button.${index}`}
          className="w-9 h-9 rounded-sm"
          style={{ color: "oklch(0.5 0 0)" }}
        >
          <Pencil className="w-3.5 h-3.5" />
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              data-ocid={`characters.delete_button.${index}`}
              className="w-9 h-9 rounded-sm"
              style={{ color: "oklch(0.5 0 0)" }}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent
            style={{
              background: "oklch(0.12 0 0)",
              border: "1px solid oklch(0.22 0 0)",
            }}
          >
            <AlertDialogHeader>
              <AlertDialogTitle style={{ color: "oklch(0.92 0 0)" }}>
                Delete {character.name}?
              </AlertDialogTitle>
              <AlertDialogDescription style={{ color: "oklch(0.55 0 0)" }}>
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel
                data-ocid={`characters.delete.cancel_button.${index}`}
                style={{
                  background: "transparent",
                  border: "1px solid oklch(0.25 0 0)",
                  color: "oklch(0.75 0 0)",
                }}
              >
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => onDelete(character.id)}
                data-ocid={`characters.delete.confirm_button.${index}`}
                style={{
                  background: "oklch(0.45 0.2 27)",
                  color: "oklch(0.97 0 0)",
                }}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </article>
  );
}

// ── Characters Page ───────────────────────────────────────────────────────────
function CharactersPage({
  characters,
  loading,
  onChat,
  onEdit,
  onDelete,
  onCreate,
}: {
  characters: Character[];
  loading: boolean;
  onChat: (c: Character) => void;
  onEdit: (c: Character) => void;
  onDelete: (id: string) => void;
  onCreate: () => void;
}) {
  return (
    <main className="min-h-screen pt-24 pb-16 px-4" data-ocid="characters.page">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p
              className="text-xs tracking-[0.3em] uppercase mb-2"
              style={{ color: "oklch(0.5 0.21 27)" }}
            >
              Library
            </p>
            <h1
              className="font-display text-4xl font-bold"
              style={{ color: "oklch(0.92 0 0)" }}
            >
              Characters
            </h1>
          </div>
          <Button
            onClick={onCreate}
            data-ocid="characters.create.primary_button"
            className="flex items-center gap-2 px-5 py-2 rounded-sm font-semibold"
            style={{
              background: "oklch(0.45 0.2 27)",
              color: "oklch(0.97 0 0)",
              border: "none",
            }}
          >
            <Plus className="w-4 h-4" />
            New Character
          </Button>
        </div>

        {loading ? (
          <div
            className="flex items-center justify-center py-24"
            data-ocid="characters.loading_state"
          >
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="typing-dot w-2.5 h-2.5 rounded-full"
                  style={{
                    background: "oklch(0.45 0.2 27)",
                    animationDelay: `${i * 0.2}s`,
                  }}
                />
              ))}
            </div>
          </div>
        ) : characters.length === 0 ? (
          <div className="text-center py-24" data-ocid="characters.empty_state">
            <p style={{ color: "oklch(0.45 0 0)" }}>
              No characters yet. Create your first one.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {characters.map((c, i) => (
              <CharacterCard
                key={c.id}
                character={c}
                index={i + 1}
                onChat={onChat}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

// ── Character Form ────────────────────────────────────────────────────────────
const AVATAR_COLORS = [
  "#8b0000",
  "#1a3a6b",
  "#4a0d6b",
  "#1a1a2e",
  "#0d3b2e",
  "#6b3a0d",
  "#0d2e6b",
  "#3b0d1a",
];

interface CharFormData {
  name: string;
  description: string;
  personality: string;
  backstory: string;
  appearance: string;
  speakingStyle: string;
  avatarColor: string;
}

const EMPTY_FORM: CharFormData = {
  name: "",
  description: "",
  personality: "",
  backstory: "",
  appearance: "",
  speakingStyle: "",
  avatarColor: "#8b0000",
};

function CharacterForm({
  initial,
  onSave,
  onCancel,
  saving,
}: {
  initial?: Character;
  onSave: (data: CharFormData) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState<CharFormData>(
    initial
      ? {
          name: initial.name,
          description: initial.description,
          personality: initial.personality,
          backstory: initial.backstory,
          appearance: initial.appearance,
          speakingStyle: initial.speakingStyle,
          avatarColor: initial.avatarColor,
        }
      : EMPTY_FORM,
  );

  const update =
    (field: keyof CharFormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const inputStyle = {
    background: "oklch(0.13 0 0)",
    border: "1px solid oklch(0.22 0 0)",
    color: "oklch(0.9 0 0)",
    borderRadius: "2px",
  };

  const labelStyle = {
    color: "oklch(0.6 0 0)",
    fontSize: "0.75rem",
    letterSpacing: "0.1em",
    textTransform: "uppercase" as const,
  };

  return (
    <main className="min-h-screen pt-24 pb-16 px-4" data-ocid="create.page">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-10">
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center gap-2 text-sm transition-colors"
            data-ocid="create.back.button"
            style={{ color: "oklch(0.5 0 0)" }}
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>
          <div>
            <p
              className="text-xs tracking-[0.3em] uppercase"
              style={{ color: "oklch(0.5 0.21 27)" }}
            >
              {initial ? "Edit" : "Create"}
            </p>
            <h1
              className="font-display text-3xl font-bold"
              style={{ color: "oklch(0.92 0 0)" }}
            >
              {initial ? `Edit ${initial.name}` : "New Character"}
            </h1>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="char-name" style={labelStyle}>
                Name \*
              </label>
              <Input
                value={form.name}
                onChange={update("name")}
                placeholder="Character name"
                id="char-name"
                data-ocid="create.name.input"
                style={inputStyle}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="char-description" style={labelStyle}>
                Description \*
              </label>
              <Textarea
                value={form.description}
                onChange={update("description")}
                placeholder="Short bio or concept"
                rows={2}
                id="char-description"
                data-ocid="create.description.textarea"
                style={inputStyle}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="char-personality" style={labelStyle}>
                Personality Traits \*
              </label>
              <Input
                value={form.personality}
                onChange={update("personality")}
                placeholder="e.g. Cunning, stoic, darkly humorous"
                id="char-personality"
                data-ocid="create.personality.input"
                style={inputStyle}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="char-backstory" style={labelStyle}>
                Backstory
              </label>
              <Textarea
                value={form.backstory}
                onChange={update("backstory")}
                placeholder="Their history, origin, key events"
                rows={3}
                id="char-backstory"
                data-ocid="create.backstory.textarea"
                style={inputStyle}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="char-appearance" style={labelStyle}>
                Appearance
              </label>
              <Textarea
                value={form.appearance}
                onChange={update("appearance")}
                placeholder="Physical description, clothing, distinguishing features"
                rows={2}
                id="char-appearance"
                data-ocid="create.appearance.textarea"
                style={inputStyle}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="char-speaking-style" style={labelStyle}>
                Speaking Style
              </label>
              <Textarea
                value={form.speakingStyle}
                onChange={update("speakingStyle")}
                placeholder="How they speak, tone, vocabulary, mannerisms"
                rows={2}
                id="char-speaking-style"
                data-ocid="create.speaking_style.textarea"
                style={inputStyle}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="char-avatar-color" style={labelStyle}>
                Avatar Color
              </label>
              <div className="flex gap-3 flex-wrap">
                {AVATAR_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, avatarColor: color }))
                    }
                    className="w-8 h-8 rounded-full transition-transform hover:scale-110"
                    style={{
                      background: color,
                      outline:
                        form.avatarColor === color
                          ? "3px solid oklch(0.5 0.21 27)"
                          : "3px solid transparent",
                      outlineOffset: "2px",
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="flex gap-3 mt-2">
              <Button
                onClick={() => onSave(form)}
                disabled={
                  saving ||
                  !form.name.trim() ||
                  !form.description.trim() ||
                  !form.personality.trim()
                }
                data-ocid="create.submit_button"
                className="px-8 py-2.5 font-semibold rounded-sm"
                style={{
                  background: "oklch(0.45 0.2 27)",
                  color: "oklch(0.97 0 0)",
                  border: "none",
                }}
              >
                {saving ? (
                  <span className="flex items-center gap-2">
                    <span className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="typing-dot w-1.5 h-1.5 rounded-full bg-white"
                          style={{ animationDelay: `${i * 0.2}s` }}
                        />
                      ))}
                    </span>
                    Saving...
                  </span>
                ) : initial ? (
                  "Save Changes"
                ) : (
                  "Create Character"
                )}
              </Button>
              <Button
                variant="ghost"
                onClick={onCancel}
                data-ocid="create.cancel_button"
                style={{ color: "oklch(0.55 0 0)" }}
              >
                Cancel
              </Button>
            </div>
          </div>

          {/* Preview */}
          <aside className="lg:col-span-1">
            <p style={labelStyle} className="mb-3">
              Preview
            </p>
            <div
              className="p-5 rounded-sm"
              style={{
                background: "oklch(0.11 0 0)",
                border: "1px solid oklch(0.2 0 0)",
              }}
            >
              <div className="flex items-start gap-3 mb-4">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-base font-bold font-display flex-shrink-0"
                  style={{
                    background: form.avatarColor,
                    color: "oklch(0.95 0 0)",
                  }}
                >
                  {form.name ? getInitials(form.name) : "?"}
                </div>
                <div>
                  <p
                    className="font-display font-semibold"
                    style={{ color: "oklch(0.92 0 0)" }}
                  >
                    {form.name || "Character Name"}
                  </p>
                  <p
                    className="text-xs mt-0.5 line-clamp-2"
                    style={{ color: "oklch(0.5 0 0)" }}
                  >
                    {form.description || "Description will appear here"}
                  </p>
                </div>
              </div>
              {form.personality && (
                <div className="flex flex-wrap gap-1.5">
                  {form.personality
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean)
                    .slice(0, 3)
                    .map((t) => (
                      <Badge
                        key={t}
                        variant="outline"
                        className="text-xs px-2 py-0.5 rounded-sm"
                        style={{
                          border: "1px solid oklch(0.25 0 0)",
                          color: "oklch(0.55 0 0)",
                          background: "transparent",
                        }}
                      >
                        {t}
                      </Badge>
                    ))}
                </div>
              )}
            </div>

            {form.backstory && (
              <div
                className="mt-4 p-4 rounded-sm"
                style={{
                  background: "oklch(0.11 0 0)",
                  border: "1px solid oklch(0.18 0 0)",
                }}
              >
                <p style={labelStyle} className="mb-2">
                  Backstory
                </p>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: "oklch(0.5 0 0)" }}
                >
                  {form.backstory}
                </p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}

// ── Chat Page ─────────────────────────────────────────────────────────────────
function ChatPage({
  character,
  onBack,
  actor,
}: {
  character: Character;
  onBack: () => void;
  actor: backendInterface | null;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Welcome message
  useEffect(() => {
    const welcome = `Greetings. I am ${character.name}. ${character.description}. How may I be of service?`;
    setMessages([{ role: "assistant", content: welcome }]);
  }, [character.name, character.description]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on message changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, isTyping]);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || isTyping) return;

    const userMsg: Message = { role: "user", content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setIsTyping(true);

    try {
      let reply: string;
      if (actor) {
        reply = await actor.sendMessage(character.id, newMessages);
      } else {
        // Fallback
        await new Promise((r) => setTimeout(r, 1200));
        reply = `*speaks in character as ${character.name}* — I hear your words, but my response requires a backend connection.`;
      }
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      toast.error("Failed to get response");
      setMessages((prev) => prev.slice(0, -1));
      setInput(text);
    } finally {
      setIsTyping(false);
      inputRef.current?.focus();
    }
  }, [input, isTyping, messages, character, actor]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <main
      className="flex flex-col h-screen"
      style={{ background: "oklch(0.07 0 0)" }}
      data-ocid="chat.page"
    >
      {/* Chat Header */}
      <header
        className="flex items-center gap-4 px-5 py-4 flex-shrink-0"
        style={{
          background: "oklch(0.1 0 0)",
          borderBottom: "1px solid oklch(0.18 0 0)",
        }}
      >
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm transition-colors"
          data-ocid="chat.back.button"
          style={{ color: "oklch(0.5 0 0)" }}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center font-bold font-display text-sm flex-shrink-0"
          style={{
            background: character.avatarColor,
            color: "oklch(0.95 0 0)",
          }}
        >
          {getInitials(character.name)}
        </div>
        <div className="flex-1">
          <p
            className="font-display font-semibold"
            style={{ color: "oklch(0.92 0 0)" }}
          >
            {character.name}
          </p>
          <p className="text-xs" style={{ color: "oklch(0.45 0 0)" }}>
            {character.description}
          </p>
        </div>
        <Badge
          className="text-xs rounded-sm"
          style={{
            background: "oklch(0.45 0.2 27 / 0.15)",
            color: "oklch(0.55 0.21 27)",
            border: "1px solid oklch(0.45 0.2 27 / 0.3)",
          }}
        >
          <Sparkles className="w-3 h-3 mr-1" />
          In Character
        </Badge>
      </header>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-4"
        data-ocid="chat.panel"
      >
        {messages.map((msg, i) => (
          <div
            key={`msg-${i}-${msg.role}`}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            } animate-fade-in`}
          >
            {msg.role === "assistant" && (
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold font-display mr-2 flex-shrink-0 mt-0.5"
                style={{
                  background: character.avatarColor,
                  color: "oklch(0.95 0 0)",
                }}
              >
                {getInitials(character.name)[0]}
              </div>
            )}
            <div
              className="max-w-[70%] px-4 py-3 rounded-sm text-sm leading-relaxed"
              style={{
                background:
                  msg.role === "user"
                    ? "oklch(0.38 0.18 27)"
                    : "oklch(0.14 0 0)",
                color: "oklch(0.92 0 0)",
                border:
                  msg.role === "user" ? "none" : "1px solid oklch(0.22 0 0)",
              }}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start" data-ocid="chat.loading_state">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold font-display mr-2 flex-shrink-0"
              style={{
                background: character.avatarColor,
                color: "oklch(0.95 0 0)",
              }}
            >
              {getInitials(character.name)[0]}
            </div>
            <div
              className="px-4 py-3 rounded-sm flex items-center gap-1.5"
              style={{
                background: "oklch(0.14 0 0)",
                border: "1px solid oklch(0.22 0 0)",
              }}
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="typing-dot w-2 h-2 rounded-full"
                  style={{
                    background: "oklch(0.5 0 0)",
                    animationDelay: `${i * 0.2}s`,
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Input Bar */}
      <div
        className="flex-shrink-0 px-4 py-4"
        style={{
          background: "oklch(0.1 0 0)",
          borderTop: "1px solid oklch(0.18 0 0)",
        }}
      >
        <div className="max-w-4xl mx-auto flex gap-3 items-center">
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${character.name}...`}
            disabled={isTyping}
            data-ocid="chat.input"
            className="flex-1 rounded-sm text-sm"
            style={{
              background: "oklch(0.13 0 0)",
              border: "1px solid oklch(0.22 0 0)",
              color: "oklch(0.9 0 0)",
            }}
          />
          <Button
            onClick={sendMessage}
            disabled={isTyping || !input.trim()}
            data-ocid="chat.submit_button"
            size="icon"
            className="w-10 h-10 rounded-sm flex-shrink-0"
            style={{
              background: "oklch(0.45 0.2 27)",
              color: "oklch(0.97 0 0)",
              border: "none",
            }}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </main>
  );
}

// ── Footer ────────────────────────────────────────────────────────────────────
function Footer() {
  const year = new Date().getFullYear();
  const utm = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`;
  return (
    <footer
      className="py-8 text-center text-xs"
      style={{
        borderTop: "1px solid oklch(0.15 0 0)",
        color: "oklch(0.35 0 0)",
      }}
    >
      © {year}. Built with ❤️ using{" "}
      <a
        href={utm}
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: "oklch(0.5 0.21 27)" }}
      >
        caffeine.ai
      </a>
    </footer>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────────
export default function App() {
  const { actor: _actor, isFetching } = useActor();
  const actor = _actor as backendInterface | null;
  const [view, setView] = useState<View>("home");
  const [characters, setCharacters] = useState<Character[]>([]);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(
    null,
  );
  const [editingCharacter, setEditingCharacter] = useState<Character | null>(
    null,
  );
  const [loadingChars, setLoadingChars] = useState(true);
  const [saving, setSaving] = useState(false);
  const seededRef = useRef(false);

  // Load characters + seed defaults
  useEffect(() => {
    if (!actor || isFetching || seededRef.current) return;
    seededRef.current = true;

    (async () => {
      try {
        let chars = await actor.getCharacters();
        if (chars.length === 0) {
          // Seed defaults in parallel
          const seeded = await Promise.all(
            DEFAULT_CHARACTERS.map((c) =>
              actor.createCharacter({ ...c, createdAt: BigInt(Date.now()) }),
            ),
          );
          chars = seeded;
        }
        setCharacters(chars);
      } catch {
        // Fallback: show defaults locally
        setCharacters(
          DEFAULT_CHARACTERS.map((c) => ({
            ...c,
            createdAt: BigInt(Date.now()),
          })),
        );
      } finally {
        setLoadingChars(false);
      }
    })();
  }, [actor, isFetching]);

  const navigate = (v: View) => {
    if (v !== "chat" && v !== "edit") {
      setSelectedCharacter(null);
      setEditingCharacter(null);
    }
    setView(v);
    window.scrollTo(0, 0);
  };

  const handleChat = (c: Character) => {
    setSelectedCharacter(c);
    setView("chat");
  };

  const handleEdit = (c: Character) => {
    setEditingCharacter(c);
    setView("edit");
  };

  const handleDelete = async (id: string) => {
    try {
      if (actor) await actor.deleteCharacter(id);
      setCharacters((prev) => prev.filter((c) => c.id !== id));
      toast.success("Character deleted");
    } catch {
      toast.error("Failed to delete character");
    }
  };

  const handleSaveNew = async (data: CharFormData) => {
    setSaving(true);
    try {
      const newChar: Character = {
        ...data,
        id: generateId(),
        createdAt: BigInt(Date.now()),
        isDefault: false,
      };
      if (actor) {
        const saved = await actor.createCharacter(newChar);
        setCharacters((prev) => [...prev, saved]);
      } else {
        setCharacters((prev) => [...prev, newChar]);
      }
      toast.success("Character created");
      navigate("characters");
    } catch {
      toast.error("Failed to create character");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async (data: CharFormData) => {
    if (!editingCharacter) return;
    setSaving(true);
    try {
      const updated: Character = {
        ...editingCharacter,
        ...data,
      };
      if (actor) {
        await actor.updateCharacter(updated);
      }
      setCharacters((prev) =>
        prev.map((c) => (c.id === updated.id ? updated : c)),
      );
      toast.success("Character updated");
      navigate("characters");
    } catch {
      toast.error("Failed to update character");
    } finally {
      setSaving(false);
    }
  };

  const showNav = view !== "chat";

  return (
    <div className="min-h-screen" style={{ background: "oklch(0.07 0 0)" }}>
      <Toaster
        theme="dark"
        toastOptions={{
          style: {
            background: "oklch(0.12 0 0)",
            border: "1px solid oklch(0.22 0 0)",
            color: "oklch(0.9 0 0)",
          },
        }}
      />

      {showNav && <NavBar currentView={view} onNav={navigate} />}

      {view === "home" && <HomePage onNav={navigate} />}

      {view === "characters" && (
        <CharactersPage
          characters={characters}
          loading={loadingChars}
          onChat={handleChat}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onCreate={() => navigate("create")}
        />
      )}

      {view === "create" && (
        <CharacterForm
          onSave={handleSaveNew}
          onCancel={() => navigate("characters")}
          saving={saving}
        />
      )}

      {view === "edit" && editingCharacter && (
        <CharacterForm
          initial={editingCharacter}
          onSave={handleSaveEdit}
          onCancel={() => navigate("characters")}
          saving={saving}
        />
      )}

      {view === "chat" && selectedCharacter && (
        <ChatPage
          character={selectedCharacter}
          onBack={() => navigate("characters")}
          actor={actor}
        />
      )}
    </div>
  );
}
