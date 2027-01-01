"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  FlaskConical,
  Atom,
  Zap,
  Dna,
  Leaf,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Search,
  Sparkles,
  Lightbulb,
  BookOpen,
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  Shield,
  ListChecks,
  Target,
  CheckCircle2,
  Compass,
  Flame,
  Filter,
  Volume2,
  VolumeX,
} from "lucide-react";
import ConceptAudioPlayer from "@/components/ConceptAudioPlayer";
import { useSpeechNarration } from "@/hooks/useSpeechNarration";
import { buildTeacherLectureScript } from "@/utils/teacherLectureScript";
import PremiumMathRenderer from "@/components/PremiumMathRenderer";
import {
  SCIENCE_DIAGRAMS_MASTER,
  NCERT_PHYSICS_DIAGRAMS_VAULT,
  type VisualDiagramAsset,
  type ScienceDiagram,
} from "@/data/scienceDiagramsData";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  X,
  ExternalLink,
  Image as ImageIcon,
} from "lucide-react";
import BiologyVisualSchematic from "@/components/BiologyVisualSchematics";
import { getChapterQuestions } from "@/data/chapters";
import { SCIENCE_CHAPTER_CONCEPTS, getScienceChapter, type ScienceChapterConcept } from "@/data/scienceConcepts";
import {
  SCIENCE_CONCEPTS_AND_EXAMPLES,
  type ScienceConceptTopic,
  type ScienceConceptExample
} from "@/data/scienceConceptsAndExamples";
import ScienceDefinitionsView from "@/components/ScienceDefinitionsView";

interface ScienceConceptsHubViewProps {
  isDark: boolean;
  activeChapterNo?: number;
  isEmbeddedInCommand?: boolean;
  onChapterChange?: (chapterNo: number) => void;
  onOpenQuestionBank?: (chapterNo?: number) => void;
  onOpenActivities?: (chapterNo?: number) => void;
  onOpenReactions?: (chapterNo?: number) => void;
  onOpenDiagrams?: (chapterNo?: number) => void;
  onOpenHots?: (subject: "math" | "science" | "sst", chapterNo?: number) => void;
}

// Chapter metadata list
const CHAPTER_LIST = [
  { no: 1, name: "Chemical Reactions and Equations", shortName: "Ch 1: Reactions", discipline: "Chemistry", weightage: "6–8 Marks", icon: FlaskConical },
  { no: 2, name: "Acids, Bases and Salts", shortName: "Ch 2: Acids & Salts", discipline: "Chemistry", weightage: "6–8 Marks", icon: FlaskConical },
  { no: 3, name: "Metals and Non-Metals", shortName: "Ch 3: Metals", discipline: "Chemistry", weightage: "7–9 Marks", icon: FlaskConical },
  { no: 4, name: "Carbon and its Compounds", shortName: "Ch 4: Carbon", discipline: "Chemistry", weightage: "6–8 Marks", icon: FlaskConical },
  { no: 5, name: "Life Processes", shortName: "Ch 5: Life Processes", discipline: "Biology", weightage: "8–10 Marks", icon: Dna },
  { no: 6, name: "Control and Coordination", shortName: "Ch 6: Control", discipline: "Biology", weightage: "6–7 Marks", icon: Dna },
  { no: 7, name: "How do Organisms Reproduce?", shortName: "Ch 7: Reproduction", discipline: "Biology", weightage: "6–8 Marks", icon: Dna },
  { no: 8, name: "Heredity and Evolution", shortName: "Ch 8: Heredity", discipline: "Biology", weightage: "5–7 Marks", icon: Dna },
  { no: 9, name: "Light — Reflection and Refraction", shortName: "Ch 9: Light", discipline: "Physics", weightage: "9–10 Marks", icon: Zap },
  { no: 10, name: "The Human Eye and Colourful World", shortName: "Ch 10: Human Eye", discipline: "Physics", weightage: "4–5 Marks", icon: Zap },
  { no: 11, name: "Electricity", shortName: "Ch 11: Electricity", discipline: "Physics", weightage: "7–8 Marks", icon: Zap },
  { no: 12, name: "Magnetic Effects of Electric Current", shortName: "Ch 12: Magnetism", discipline: "Physics", weightage: "6–7 Marks", icon: Zap },
  { no: 13, name: "Our Environment", shortName: "Ch 13: Environment", discipline: "Natural Resources", weightage: "5 Marks", icon: Leaf },
];

function getDisciplineColors(discipline: string, isDark: boolean) {
  switch (discipline) {
    case "Chemistry":
      return {
        badge: isDark ? "bg-amber-500/15 text-amber-400 border-amber-500/30" : "bg-amber-100 text-amber-950 font-extrabold border-amber-300",
        accent: isDark ? "border-amber-500/30" : "border-amber-300",
        glow: "shadow-amber-500/10",
        icon: isDark ? "text-amber-400" : "text-amber-700",
        tag: isDark ? "bg-amber-950/40 text-amber-300 border-amber-800/40" : "bg-amber-100 text-amber-950 font-bold border-amber-300",
      };
    case "Biology":
      return {
        badge: isDark ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" : "bg-emerald-100 text-emerald-950 font-extrabold border-emerald-300",
        accent: isDark ? "border-emerald-500/30" : "border-emerald-300",
        glow: "shadow-emerald-500/10",
        icon: isDark ? "text-emerald-400" : "text-emerald-700",
        tag: isDark ? "bg-emerald-950/40 text-emerald-300 border-emerald-800/40" : "bg-emerald-100 text-emerald-950 font-bold border-emerald-300",
      };
    case "Physics":
      return {
        badge: isDark ? "bg-blue-500/15 text-blue-400 border-blue-500/30" : "bg-blue-100 text-blue-950 font-extrabold border-blue-300",
        accent: isDark ? "border-blue-500/30" : "border-blue-300",
        glow: "shadow-blue-500/10",
        icon: isDark ? "text-blue-400" : "text-blue-700",
        tag: isDark ? "bg-blue-950/40 text-blue-300 border-blue-800/40" : "bg-blue-100 text-blue-950 font-bold border-blue-300",
      };
    default:
      return {
        badge: isDark ? "bg-teal-500/15 text-teal-400 border-teal-500/30" : "bg-teal-100 text-teal-950 font-extrabold border-teal-300",
        accent: isDark ? "border-teal-500/30" : "border-teal-300",
        glow: "shadow-teal-500/10",
        icon: isDark ? "text-teal-400" : "text-teal-700",
        tag: isDark ? "bg-teal-950/40 text-teal-300 border-teal-800/40" : "bg-teal-100 text-teal-950 font-bold border-teal-200",
      };
  }
}

function getDisciplineIcon(discipline: string) {
  switch (discipline) {
    case "Chemistry": return FlaskConical;
    case "Physics": return Zap;
    case "Biology": return Dna;
    default: return Leaf;
  }
}


function getSectionDiagramAssets(chapterNo: number, sectionId: string, heading: string): VisualDiagramAsset[] {
  const h = heading.toLowerCase();
  const s = sectionId.toLowerCase();

  if (chapterNo === 9) {
    if (s.includes("mirror") || h.includes("mirror") || h.includes("reflection")) {
      return NCERT_PHYSICS_DIAGRAMS_VAULT.filter((d) => d.category === "Spherical Mirrors");
    }
    if (s.includes("glass") || s.includes("slab") || h.includes("glass") || h.includes("slab") || (s.includes("refraction") && !s.includes("lens"))) {
      return NCERT_PHYSICS_DIAGRAMS_VAULT.filter((d) => d.id === "diag_asset_glass_slab_refraction");
    }
    if (s.includes("lens") || h.includes("lens")) {
      return NCERT_PHYSICS_DIAGRAMS_VAULT.filter((d) => d.category === "Lenses & Refraction");
    }
  }

  if (chapterNo === 10) {
    if (s.includes("eye") || s.includes("defect") || h.includes("eye") || h.includes("defect") || h.includes("myopia")) {
      return NCERT_PHYSICS_DIAGRAMS_VAULT.filter(
        (d) =>
          d.id === "diag_asset_anatomy_human_eye" ||
          d.id === "diag_asset_myopia_correction" ||
          d.id === "diag_asset_hypermetropia_correction"
      );
    }
    if (s.includes("prism") || s.includes("dispersion") || h.includes("prism") || h.includes("dispersion")) {
      return NCERT_PHYSICS_DIAGRAMS_VAULT.filter(
        (d) =>
          d.id === "diag_asset_prism_refraction" ||
          d.id === "diag_asset_prism_dispersion" ||
          d.id === "diag_asset_spectrum_recombination"
      );
    }
    if (s.includes("rainbow") || s.includes("atmospheric") || h.includes("rainbow") || h.includes("atmospheric")) {
      return NCERT_PHYSICS_DIAGRAMS_VAULT.filter(
        (d) =>
          d.id === "diag_asset_rainbow_atmospheric" ||
          d.id === "diag_asset_atmospheric_refraction"
      );
    }
  }

  if (chapterNo === 11) {
    if (s.includes("ohm") || h.includes("ohm")) {
      return NCERT_PHYSICS_DIAGRAMS_VAULT.filter((d) => d.id === "diag_asset_ohms_law_circuit");
    }
    if (
      s.includes("resistor") ||
      s.includes("series") ||
      s.includes("parallel") ||
      h.includes("resistor") ||
      h.includes("series") ||
      h.includes("parallel")
    ) {
      return NCERT_PHYSICS_DIAGRAMS_VAULT.filter(
        (d) =>
          d.id === "diag_asset_resistors_in_series" ||
          d.id === "diag_asset_resistors_in_parallel"
      );
    }
  }

  if (chapterNo === 12) {
    if (s.includes("domestic") || s.includes("circuit") || h.includes("domestic") || h.includes("circuit")) {
      return NCERT_PHYSICS_DIAGRAMS_VAULT.filter((d) => d.id === "diag_asset_domestic_electric_circuit");
    }
  }

  return [];
}

function getBioSchematicId(diagId: string): string {
  switch (diagId) {
    case "diag_chem_electrolysis_water": return "chem_electrolysis";
    case "diag_chem_acid_zinc_h2": return "chem_acid_zinc";
    case "diag_chem_electrolytic_refining_rusting": return "chem_refining_copper";
    case "diag_chem_carbon_micelle_allotropes": return "chem_soap_micelle";
    case "diag_bio_digestive_system": return "bio_alimentary_canal";
    case "diag_bio_respiratory_system": return "bio_respiratory_system";
    case "diag_bio_heart_circulation": return "bio_heart_double_circulation";
    case "diag_bio_excretion_nephron": return "bio_excretion_nephron";
    case "diag_bio_neuron_reflex_arc": return "bio_neuron_reflex_arc";
    case "diag_bio_flower_pollen": return "bio_flower_anatomy";
    case "diag_bio_mendel_crosses": return "bio_mendel_crosses";
    case "bio_human_brain": return "bio_human_brain";
    case "bio_pollen_germination": return "bio_pollen_germination";
    case "bio_human_reproduction": return "bio_human_reproduction";
    case "bio_flower_anatomy": return "bio_flower_anatomy";
    case "bio_neuron_reflex_arc": return "bio_neuron_reflex_arc";
    case "bio_mendel_crosses": return "bio_mendel_crosses";
    default: return diagId;
  }
}

function getSectionMasterDiagram(chapterNo: number, sectionId: string, heading: string): ScienceDiagram | undefined {
  const h = heading.toLowerCase();
  const s = sectionId.toLowerCase();

  if (chapterNo === 1) {
    return SCIENCE_DIAGRAMS_MASTER.find((d) => d.id === "diag_chem_electrolysis_water");
  }
  if (chapterNo === 2) {
    return SCIENCE_DIAGRAMS_MASTER.find((d) => d.id === "diag_chem_acid_zinc_h2");
  }
  if (chapterNo === 3) {
    return SCIENCE_DIAGRAMS_MASTER.find((d) => d.id === "diag_chem_electrolytic_refining_rusting");
  }
  if (chapterNo === 4) {
    return SCIENCE_DIAGRAMS_MASTER.find((d) => d.id === "diag_chem_carbon_micelle_allotropes");
  }

  if (chapterNo === 5) {
    if (s.includes("digest") || s.includes("nutrit") || h.includes("digest") || h.includes("nutrit") || h.includes("alimentary")) {
      return SCIENCE_DIAGRAMS_MASTER.find((d) => d.id === "diag_bio_digestive_system");
    }
    if (s.includes("respirat") || s.includes("lung") || s.includes("breath") || h.includes("respirat") || h.includes("lung") || h.includes("breath") || h.includes("trachea")) {
      return SCIENCE_DIAGRAMS_MASTER.find((d) => d.id === "diag_bio_respiratory_system");
    }
    if (s.includes("circulat") || s.includes("heart") || s.includes("transport") || h.includes("circulat") || h.includes("heart") || h.includes("transport")) {
      return SCIENCE_DIAGRAMS_MASTER.find((d) => d.id === "diag_bio_heart_circulation");
    }
    if (s.includes("excret") || s.includes("nephron") || h.includes("excret") || h.includes("nephron") || h.includes("kidney")) {
      return SCIENCE_DIAGRAMS_MASTER.find((d) => d.id === "diag_bio_excretion_nephron");
    }
  }

  if (chapterNo === 6) {
    if (s.includes("brain") || h.includes("brain") || s.includes("protect") || h.includes("protect")) {
      return SCIENCE_DIAGRAMS_MASTER.find((d) => d.id === "bio_human_brain");
    }
    return SCIENCE_DIAGRAMS_MASTER.find((d) => d.id === "diag_bio_neuron_reflex_arc" || d.id === "bio_neuron_reflex_arc");
  }

  if (chapterNo === 7) {
    if (s.includes("human") || s.includes("reproduct") || h.includes("human") || h.includes("reproduct") || h.includes("menstruat") || h.includes("contracept")) {
      return SCIENCE_DIAGRAMS_MASTER.find((d) => d.id === "bio_human_reproduction");
    }
    if (s.includes("pollen") || h.includes("pollen") || s.includes("fertil") || h.includes("fertil") || s.includes("seed") || h.includes("seed")) {
      return SCIENCE_DIAGRAMS_MASTER.find((d) => d.id === "bio_pollen_germination");
    }
    return SCIENCE_DIAGRAMS_MASTER.find((d) => d.id === "bio_flower_anatomy" || d.id === "diag_bio_flower_pollen");
  }

  if (chapterNo === 8) {
    return SCIENCE_DIAGRAMS_MASTER.find((d) => d.id === "bio_mendel_crosses" || d.id === "diag_bio_mendel_crosses");
  }

  if (chapterNo === 12) {
    if (s.includes("solenoid") || s.includes("field") || h.includes("solenoid") || h.includes("magnetic field")) {
      return SCIENCE_DIAGRAMS_MASTER.find((d) => d.id === "diag_magnetism_solenoid_domestic");
    }
  }

  return undefined;
}

export default function ScienceConceptsHubView({
  isDark,
  activeChapterNo,
  isEmbeddedInCommand = false,
  onChapterChange,
  onOpenQuestionBank,
  onOpenActivities,
  onOpenReactions,
  onOpenDiagrams,
  onOpenHots,
}: ScienceConceptsHubViewProps) {
  const [selectedChapterNo, setSelectedChapterNo] = useState<number>(activeChapterNo || 1);
  const [disciplineFilter, setDisciplineFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeZoomAsset, setActiveZoomAsset] = useState<VisualDiagramAsset | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [activeBioPin, setActiveBioPin] = useState<string | null>(null);
  const [expandedSectionIds, setExpandedSectionIds] = useState<Record<string, boolean>>({});

  // 3-Minute Dopamine Board Sprint State
  const [sprintAnswers, setSprintAnswers] = useState<Record<string, number>>({});
  const [sprintRevealed, setSprintRevealed] = useState<Record<string, boolean>>({});

  // Leveled Board Solved Examples State (1M, 2M-3M, 4M-5M Case Studies)
  const [examplesLevelFilter, setExamplesLevelFilter] = useState<"all" | "level1" | "level2" | "level3">("all");
  const [revealedExampleSolutions, setRevealedExampleSolutions] = useState<Record<string, boolean>>({});
  const [exampleDisplayLimit, setExampleDisplayLimit] = useState<number>(6);

  const rawChNo = isEmbeddedInCommand && activeChapterNo !== undefined ? activeChapterNo : selectedChapterNo;
  const currentChNo = rawChNo >= 1 && rawChNo <= 13 ? rawChNo : 1;

  const chapterSprintQuestions = useMemo(() => {
    const qs = getChapterQuestions(currentChNo, "science");
    return qs.filter(q => q.options && q.options.length > 0).slice(0, 3);
  }, [currentChNo]);

  useEffect(() => {
    if (activeChapterNo !== undefined) {
      const clamped = activeChapterNo >= 1 && activeChapterNo <= 13 ? activeChapterNo : 1;
      setSelectedChapterNo(clamped);
    }
  }, [activeChapterNo]);

  const currentChapter = useMemo<ScienceChapterConcept>(
    () => getScienceChapter(currentChNo) || SCIENCE_CHAPTER_CONCEPTS[0],
    [currentChNo]
  );

  const narration = useSpeechNarration();
  const { stop: stopNarration } = narration;

  // Stop narration if chapter switches
  useEffect(() => {
    stopNarration();
  }, [currentChNo, stopNarration]);

  const currentMeta = useMemo(() => CHAPTER_LIST.find((c) => c.no === currentChNo) || CHAPTER_LIST[0], [currentChNo]);

  const getChapterFullText = useCallback(() => {
    if (!currentChapter) return "";
    return buildTeacherLectureScript(
      {
        chapterNo: currentChNo,
        title: currentChapter.title,
        subject: "Science",
        discipline: currentMeta.discipline,
        oneLiner: currentChapter.oneLiner,
        analogyTitle: currentChapter.analogyTitle,
        analogyContent: currentChapter.analogyContent,
        sections: currentChapter.sections,
      },
      { mode: narration.lectureMode }
    );
  }, [currentChapter, currentChNo, currentMeta.discipline, narration.lectureMode]);

  const playSectionNarration = useCallback(
    (sec: typeof currentChapter.sections[0]) => {
      if (!currentChapter) return;
      const script = buildTeacherLectureScript(
        {
          chapterNo: currentChNo,
          title: currentChapter.title,
          subject: "Science",
          discipline: currentMeta.discipline,
          oneLiner: currentChapter.oneLiner,
          analogyTitle: currentChapter.analogyTitle,
          analogyContent: currentChapter.analogyContent,
          sections: currentChapter.sections,
        },
        { mode: narration.lectureMode, targetSectionId: sec.id }
      );
      narration.speak(script, sec.heading);
    },
    [narration, currentChapter, currentChNo, currentMeta.discipline]
  );

  // Chapter Topics and Examples from SCIENCE_CONCEPTS_AND_EXAMPLES
  const chapterTopics = useMemo(() => {
    return SCIENCE_CONCEPTS_AND_EXAMPLES.filter((t) => t.chapterNo === currentChNo);
  }, [currentChNo]);

  const chapterExamples = useMemo(() => {
    return chapterTopics.flatMap((t) => t.examples);
  }, [chapterTopics]);

  const filteredChapterExamples = useMemo(() => {
    if (examplesLevelFilter === "all") return chapterExamples;
    if (examplesLevelFilter === "level1") return chapterExamples.filter(e => e.level.includes("Level 1"));
    if (examplesLevelFilter === "level2") return chapterExamples.filter(e => e.level.includes("Level 2"));
    return chapterExamples.filter(e => e.level.includes("Level 3"));
  }, [chapterExamples, examplesLevelFilter]);

  const displayedChapterExamples = useMemo(() => {
    return filteredChapterExamples.slice(0, exampleDisplayLimit);
  }, [filteredChapterExamples, exampleDisplayLimit]);

  useEffect(() => {
    setExampleDisplayLimit(6);
  }, [currentChNo, examplesLevelFilter]);

  const toggleExampleSolution = (id: string) => {
    setRevealedExampleSolutions(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAllExampleSolutions = () => {
    const allRevealed = filteredChapterExamples.every(e => revealedExampleSolutions[e.id]);
    const next: Record<string, boolean> = {};
    filteredChapterExamples.forEach(e => {
      next[e.id] = !allRevealed;
    });
    setRevealedExampleSolutions(next);
  };

  // Auto-expand first 2 sections when chapter changes
  useEffect(() => {
    if (!currentChapter) return;
    const init: Record<string, boolean> = {};
    currentChapter.sections.forEach((s, idx) => {
      init[s.id] = idx < 2; // first 2 sections expanded by default
    });
    setExpandedSectionIds(init);
  }, [currentChNo, currentChapter]);

  const toggleSection = useCallback((id: string) => {
    setExpandedSectionIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const expandAll = useCallback(() => {
    if (!currentChapter) return;
    const next: Record<string, boolean> = {};
    const allExpanded = currentChapter.sections.every((s) => expandedSectionIds[s.id]);
    currentChapter.sections.forEach((s) => { next[s.id] = !allExpanded; });
    setExpandedSectionIds(next);
  }, [currentChapter, expandedSectionIds]);

  const handleSelectChapter = useCallback((chNo: number) => {
    React.startTransition(() => {
      setSelectedChapterNo(chNo);
      onChapterChange?.(chNo);
      setSearchQuery("");
      setSprintRevealed({});
      setSprintAnswers({});
      setRevealedExampleSolutions({});
    });
    if (typeof window !== "undefined") {
      const topEl = document.getElementById("sci-concepts-top");
      if (topEl) {
        topEl.scrollIntoView({ behavior: "instant", block: "start" });
      }
    }
  }, [onChapterChange]);

  const filteredSections = useMemo(() => {
    if (!currentChapter) return [];
    if (!searchQuery.trim()) return currentChapter.sections;
    const q = searchQuery.toLowerCase();
    return currentChapter.sections.filter((s) =>
      s.label.toLowerCase().includes(q) ||
      s.heading.toLowerCase().includes(q) ||
      s.explanation.toLowerCase().includes(q) ||
      s.formulasOrKeyPoints?.some((f) => f.title.toLowerCase().includes(q) || f.content.toLowerCase().includes(q)) ||
      s.examinerTraps?.some((t) => t.trap.toLowerCase().includes(q)) ||
      s.stepByStepGuide?.some((g) => g.title.toLowerCase().includes(q))
    );
  }, [currentChapter, searchQuery]);

  const prevChapter = CHAPTER_LIST.find((c) => c.no === currentChNo - 1);
  const nextChapter = CHAPTER_LIST.find((c) => c.no === currentChNo + 1);

  const colors = getDisciplineColors(currentMeta.discipline, isDark);
  const disciplineIcon = getDisciplineIcon(currentMeta.discipline);



  if (!currentChapter) {
    return (
      <div className={`p-12 text-center rounded-3xl border ${isDark ? "bg-black/20 border-white/10" : "bg-slate-50 border-slate-200"}`}>
        <Atom className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p className="text-lg font-bold opacity-60">Chapter {currentChNo} content is coming soon!</p>
      </div>
    );
  }

  return (
    <div id="sci-concepts-top" className="space-y-6">

      {/* ============= CHAPTER SELECTOR RIBBON (standalone mode) ============= */}
      {!isEmbeddedInCommand && (
        <div className={`p-5 sm:p-6 rounded-3xl border space-y-4 ${
          isDark
            ? "bg-[#0c121e]/90 backdrop-blur-2xl border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.5)]"
            : "bg-white border-slate-200 shadow-lg"
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 ${
                isDark ? "bg-teal-500/20 border-teal-500/40 text-teal-400" : "bg-teal-100 border-teal-300 text-teal-800"
              }`}>
                <Atom className="w-5 h-5" />
              </div>
              <div>
                <h2 className={`text-xl font-black tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>Science — Toddler-to-Pro Master</h2>
                <p className={`text-xs font-medium ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                  Each chapter taught from zero — analogy → theory → formula → board tips
                </p>
              </div>
            </div>
            {/* Discipline filter */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "all", label: "All" },
                { id: "Chemistry", label: "🧪 Chemistry" },
                { id: "Biology", label: "🧬 Biology" },
                { id: "Physics", label: "⚡ Physics" },
                { id: "Natural Resources", label: "🌿 Ecology" },
              ].map((d) => (
                <button
                  key={d.id}
                  onClick={() => setDisciplineFilter(d.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    disciplineFilter === d.id
                      ? "bg-teal-500 text-slate-950 border-teal-400 font-black shadow-sm"
                      : isDark
                      ? "bg-black/30 border-white/5 text-slate-400 hover:text-white"
                      : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* Direct Chapter Dropdown + Quick Prev/Next (Zero Horizontal Scrolling!) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-1">
            <div className="flex items-center gap-2 flex-1">
              <label htmlFor="science-chapter-select" className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400 shrink-0">
                Chapter:
              </label>
              <div className="fabulous-select-wrapper flex-1">
                <select
                  id="science-chapter-select"
                  aria-label="Select Science Chapter directly"
                  value={currentChNo}
                  onChange={(e) => handleSelectChapter(Number(e.target.value))}
                  className={`fabulous-select ${
                    isDark ? "fabulous-select-dark" : "fabulous-select-light"
                  }`}
                >
                  {CHAPTER_LIST.filter((c) => disciplineFilter === "all" || c.discipline === disciplineFilter).map((ch) => (
                    <option key={ch.no} value={ch.no}>
                      Ch {ch.no}: {ch.name} ({ch.discipline} • {ch.weightage})
                    </option>
                  ))}
                </select>
                <div className="fabulous-select-icon text-zinc-400">
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>

              {/* Prev / Next Buttons */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => {
                    const currentIdx = CHAPTER_LIST.findIndex(c => c.no === currentChNo);
                    const prevCh = currentIdx > 0 ? CHAPTER_LIST[currentIdx - 1].no : CHAPTER_LIST[CHAPTER_LIST.length - 1].no;
                    handleSelectChapter(prevCh);
                  }}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center transition-all cursor-pointer min-h-[42px] min-w-[42px] active:scale-95 ${
                    isDark ? "bg-white/5 border-white/10 text-zinc-300 hover:text-white" : "bg-white border-slate-200 text-slate-700 shadow-2xs"
                  }`}
                  title="Previous Chapter"
                  aria-label="Previous Chapter"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    const currentIdx = CHAPTER_LIST.findIndex(c => c.no === currentChNo);
                    const nextCh = currentIdx < CHAPTER_LIST.length - 1 ? CHAPTER_LIST[currentIdx + 1].no : CHAPTER_LIST[0].no;
                    handleSelectChapter(nextCh);
                  }}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center transition-all cursor-pointer min-h-[42px] min-w-[42px] active:scale-95 ${
                    isDark ? "bg-white/5 border-white/10 text-zinc-300 hover:text-white" : "bg-white border-slate-200 text-slate-700 shadow-2xs"
                  }`}
                  title="Next Chapter"
                  aria-label="Next Chapter"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Clean Wrapped Chapter Pills (Wraps across lines, ZERO side-scrolling!) */}
          <div className="flex flex-wrap gap-1.5 pt-1.5">
            {CHAPTER_LIST.filter((c) => disciplineFilter === "all" || c.discipline === disciplineFilter).map((ch) => {
              const isSelected = ch.no === currentChNo;
              const Icon = ch.icon;
              return (
                <button
                  key={ch.no}
                  onClick={() => handleSelectChapter(ch.no)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border active:scale-95 ${
                    isSelected
                      ? "bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 border-teal-300 font-black shadow-md"
                      : isDark
                      ? "bg-black/30 border-white/5 text-slate-300 hover:text-white hover:border-white/20"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-white hover:border-slate-300"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 opacity-80 shrink-0" />
                  <span>{ch.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Prerequisite Alert for Chemistry Chapters (1-4) */}
      {currentMeta.discipline === "Chemistry" && (
        <div
          className={`p-4 sm:p-5 rounded-3xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
            isDark
              ? "bg-gradient-to-r from-amber-950/40 via-[#1a140c] to-amber-950/20 border-amber-500/30 text-amber-200 shadow-md"
              : "bg-gradient-to-r from-amber-50 via-orange-50/50 to-yellow-50 border-amber-300 text-amber-950 shadow-sm"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border ${
              isDark ? "bg-amber-500/20 border-amber-500/40 text-amber-400" : "bg-amber-100 border-amber-300 text-amber-800"
            }`}>
              <FlaskConical className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <div className="text-xs sm:text-sm font-black flex items-center gap-2">
                <span>Chemistry Foundation &amp; Core Essentials</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                  isDark ? "bg-amber-500/20 text-amber-300" : "bg-amber-200 text-amber-950 font-bold border border-amber-300"
                }`}>
                  Recommended
                </span>
              </div>
              <div className={`text-xs ${isDark ? "text-slate-300" : "text-slate-700 font-medium"}`}>
                Master Valencies, Criss-Cross formula writing, Balancing equations, and Reactivity Series to master this chapter!
              </div>
            </div>
          </div>
          <a
            href="/chemistry-basics"
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-black bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0 shadow-md decoration-transparent"
          >
            <span>Launch Dedicated Chemistry Basics Suite ➔</span>
          </a>
        </div>
      )}

      {/* ============= CHAPTER HERO ============= */}
      <div className={`p-6 sm:p-8 rounded-3xl border transition-all ${
        isDark
          ? `bg-gradient-to-br from-[#0c1524] via-[#09101c] to-[#0c1826] ${colors.accent} shadow-[0_8px_32px_rgba(0,0,0,0.25)]`
          : `bg-gradient-to-br from-slate-50/90 via-white to-slate-50/80 border-slate-200 shadow-md`
      }`}>
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className={`px-3.5 py-1 rounded-full text-xs font-mono font-black uppercase tracking-wider flex items-center gap-1.5 ${colors.badge} border`}>
                {React.createElement(disciplineIcon, { className: "w-3.5 h-3.5" })}
                {currentMeta.discipline}
              </span>
              <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full border ${colors.tag}`}>
                Chapter {currentChNo} of 13
              </span>
              <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full border ${
                isDark ? "bg-amber-500/15 text-amber-300 border-amber-500/30" : "bg-amber-100 text-amber-950 font-bold border-amber-300"
              }`}>
                Board: {currentMeta.weightage}
              </span>
            </div>

            <h2 className={`text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>
              {currentChapter.title}
            </h2>

            {/* One-liner */}
            <p className={`text-sm sm:text-base leading-relaxed ${isDark ? "text-teal-300/90 font-medium" : "text-teal-900 font-semibold"}`}>
              💡 {currentChapter.oneLiner}
            </p>

            {/* Section jump pills */}
            <div className="pt-1">
              <span className={`text-[11px] font-mono font-bold uppercase tracking-wider block mb-2 ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                Topics in this chapter:
              </span>
              <div className="flex flex-wrap gap-2">
                {currentChapter.sections.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setExpandedSectionIds((prev) => ({ ...prev, [s.id]: true }));
                      document.getElementById(`sci-section-${s.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                      isDark
                        ? "bg-white/5 border-white/10 text-teal-300 hover:bg-teal-500/20 hover:border-teal-400/40"
                        : "bg-white border-slate-200 text-teal-900 hover:bg-teal-50 shadow-xs"
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-teal-500/20 text-[10px] flex items-center justify-center font-mono font-black">
                      {idx + 1}
                    </span>
                    <span>{s.label.split(".")[1]?.trim() || s.label}</span>
                  </button>
                ))}
                <button
                  onClick={() => {
                    document.getElementById("sci-definitions-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    isDark
                      ? "bg-teal-500/15 border-teal-500/30 text-teal-300 hover:bg-teal-500/25"
                      : "bg-teal-100 border-teal-300 text-teal-950 hover:bg-teal-200"
                  }`}
                >
                  <Sparkles className={`w-3.5 h-3.5 ${isDark ? "text-teal-400" : "text-teal-700"}`} />
                  <span>💎 Core Definitions</span>
                </button>
                {chapterExamples.length > 0 && (
                  <button
                    onClick={() => {
                      document.getElementById("sci-solved-examples")?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                      isDark
                        ? "bg-amber-500/15 border-amber-500/30 text-amber-300 hover:bg-amber-500/25"
                        : "bg-amber-100 border-amber-300 text-amber-950 hover:bg-amber-200"
                    }`}
                  >
                    <Target className={`w-3.5 h-3.5 ${isDark ? "text-amber-400" : "text-amber-700"}`} />
                    <span>🎯 {chapterExamples.length} Board Solved Qs</span>
                  </button>
                )}
                {chapterSprintQuestions.length > 0 && (
                  <button
                    onClick={() => {
                      document.getElementById("sci-sprint-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                      isDark
                        ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25"
                        : "bg-emerald-100 border-emerald-300 text-emerald-950 hover:bg-emerald-200"
                    }`}
                  >
                    <Flame className={`w-3.5 h-3.5 ${isDark ? "text-emerald-400" : "text-emerald-700"}`} />
                    <span>⏱️ 3-Min Sprint (+XP)</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: stats + buttons */}
          <div className="flex flex-col gap-3 shrink-0 w-full lg:w-auto">
            <div className={`p-4 rounded-2xl border text-center ${isDark ? "bg-black/30 border-white/10" : "bg-white border-slate-200 shadow-xs"}`}>
              <div className="flex items-center justify-around gap-5">
                <div>
                  <span className={`text-[10px] font-mono uppercase font-bold block ${isDark ? "text-teal-400" : "text-teal-700 font-extrabold"}`}>Sections</span>
                  <span className="text-2xl font-mono font-black">{currentChapter.sections.length}</span>
                </div>
                <div className={`w-px h-8 ${isDark ? "bg-white/10" : "bg-slate-200"}`} />
                <div>
                  <span className={`text-[10px] font-mono uppercase font-bold block ${isDark ? "text-amber-400" : "text-amber-700 font-extrabold"}`}>Discipline</span>
                  <span className="text-sm font-mono font-black">{currentMeta.discipline}</span>
                </div>
              </div>
            </div>
            <button
              onClick={expandAll}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                isDark ? "bg-white/5 border-white/10 hover:bg-white/10 text-slate-200" : "bg-white border-slate-200 text-slate-700 shadow-xs hover:bg-slate-50"
              }`}
            >
              {currentChapter.sections.every((s) => expandedSectionIds[s.id]) ? "Collapse All" : "Expand All"}
            </button>
            <div className="flex flex-wrap items-center gap-2">
              {onOpenDiagrams && (
                <button
                  onClick={() => onOpenDiagrams(currentChNo)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 shadow-sm ${
                    isDark
                      ? "bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border-purple-500/30"
                      : "bg-purple-100 hover:bg-purple-200 text-purple-950 font-bold border-purple-300"
                  }`}
                  title="Open Diagrams Vault for this chapter"
                >
                  <Compass className={`w-3.5 h-3.5 ${isDark ? "text-purple-400" : "text-purple-700"}`} />
                  <span>Diagrams</span>
                </button>
              )}

              {onOpenHots && (
                <button
                  onClick={() => onOpenHots("science", currentChNo)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    isDark
                      ? "bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border-rose-500/30"
                      : "bg-rose-100 hover:bg-rose-200 text-rose-950 font-bold border-rose-300"
                  }`}
                  title="Open Competitive HOTS questions"
                >
                  <Flame className={`w-3.5 h-3.5 ${isDark ? "text-rose-400" : "text-rose-700"}`} />
                  <span>HOTS</span>
                </button>
              )}

              {onOpenActivities && (
                <button
                  onClick={() => onOpenActivities(currentChNo)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    isDark
                      ? "bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border-cyan-500/30"
                      : "bg-cyan-100 hover:bg-cyan-200 text-cyan-950 font-bold border-cyan-300"
                  }`}
                  title="Open NCERT Lab Activities"
                >
                  <FlaskConical className={`w-3.5 h-3.5 ${isDark ? "text-cyan-400" : "text-cyan-700"}`} />
                  <span>Lab Activities</span>
                </button>
              )}

              {onOpenReactions && (
                <button
                  onClick={() => onOpenReactions(currentChNo)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    isDark
                      ? "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30"
                      : "bg-emerald-100 hover:bg-emerald-200 text-emerald-950 font-bold border-emerald-300"
                  }`}
                  title="Open Chemical Reactions vault"
                >
                  <Atom className={`w-3.5 h-3.5 ${isDark ? "text-emerald-400" : "text-emerald-700"}`} />
                  <span>Reactions</span>
                </button>
              )}
            </div>

            {onOpenQuestionBank && (
              <button
                onClick={() => onOpenQuestionBank(currentChNo)}
                className="px-5 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20"
              >
                <Sparkles className="w-4 h-4" />
                <span>Practice Questions →</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ============= MASTER CONCEPT AUDIO PLAYER ============= */}
      {narration.isSupported && (
        <ConceptAudioPlayer
          isDark={isDark}
          isPlaying={narration.isPlaying}
          isPaused={narration.isPaused}
          isLoadingAudio={narration.isLoadingAudio}
          currentTitle={narration.currentTitle}
          progressPercent={narration.progressPercent}
          currentChunkIndex={narration.currentChunkIndex}
          totalChunks={narration.totalChunks}
          currentSpokenText={narration.currentSpokenText}
          playbackRate={narration.playbackRate}
          volume={narration.volume}
          voices={narration.voices}
          selectedVoiceId={narration.selectedVoiceId}
          lectureMode={narration.lectureMode}
          onToggleLectureMode={narration.setLectureMode}
          onPlay={() => narration.speak(getChapterFullText(), currentChapter.title)}
          onPause={narration.pause}
          onResume={narration.resume}
          onStop={narration.stop}
          onChangeRate={narration.changeRate}
          onChangeVoice={narration.changeVoice}
          onVolumeChange={narration.setVolume}
        />
      )}

      {/* ============= ANALOGY CARD ============= */}
      <div className={`p-6 sm:p-7 rounded-3xl border ${
        isDark
          ? "bg-gradient-to-br from-violet-950/40 to-purple-950/30 border-violet-500/25"
          : "bg-gradient-to-br from-violet-50 to-purple-50/50 border-violet-200"
      }`}>
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-2xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center shrink-0">
            <Lightbulb className={`w-5 h-5 ${isDark ? "text-violet-400" : "text-violet-700"}`} />
          </div>
          <div className="space-y-2 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className={`text-xs font-mono font-bold uppercase tracking-wider ${isDark ? "text-violet-400" : "text-violet-900 font-extrabold"}`}>
                Toddler Analogy — Understand Before You Memorise
              </span>
              <button
                onClick={() =>
                  narration.speak(
                    `Intuition Story: ${currentChapter.analogyTitle}. ${currentChapter.analogyContent}`,
                    currentChapter.analogyTitle
                  )
                }
                className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 shrink-0 ${
                  isDark
                    ? "bg-violet-500/20 hover:bg-violet-500/30 text-violet-300 border-violet-500/40"
                    : "bg-white hover:bg-violet-50 text-violet-950 border-violet-300 shadow-2xs"
                }`}
                title="Listen to Toddler Analogy story"
              >
                <Volume2 className="w-3.5 h-3.5 text-violet-400" />
                <span>Listen Story</span>
              </button>
            </div>
            <h3 className={`text-lg sm:text-xl font-black ${isDark ? "text-white" : "text-slate-900"}`}>
              {currentChapter.analogyTitle}
            </h3>
            <div className={`text-sm sm:text-base leading-relaxed whitespace-pre-line ${isDark ? "text-violet-200/90" : "text-violet-950 font-medium"}`}>
              <PremiumMathRenderer content={currentChapter.analogyContent} isDark={isDark} />
            </div>
          </div>
        </div>
      </div>

      {/* ============= FOUNDATIONS & CORE DEFINITIONS ============= */}
      <div id="sci-definitions-section">
        <ScienceDefinitionsView
          isDark={isDark}
          activeChapterNo={currentChNo}
          chapterTitle={currentChapter.title}
          onOpenQuestionBank={onOpenQuestionBank}
        />
      </div>

      {/* ============= SEARCH & SECTION CONTROLS TOOLBAR ============= */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder={`Search within Chapter ${currentChNo}: ${currentChapter.title}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pl-10 pr-10 py-2.5 rounded-2xl text-xs sm:text-sm font-medium border outline-none transition-all ${
              isDark
                ? "bg-black/40 border-white/10 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                : "bg-white border-slate-200 text-slate-900 focus:border-teal-500 shadow-sm"
            }`}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white cursor-pointer px-1 py-0.5 rounded"
              title="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        <button
          onClick={expandAll}
          className={`px-3.5 py-2.5 rounded-2xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0 ${
            isDark
              ? "bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10"
              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs"
          }`}
          title="Toggle expanding all topics or collapsing into a simplified roadmap"
        >
          <span>
            {currentChapter && currentChapter.sections.every(s => expandedSectionIds[s.id])
              ? "Collapse All Topics ▲"
              : "Expand All Topics ▼"}
          </span>
        </button>
      </div>

      {/* ============= SECTIONS ============= */}
      <div className="space-y-5">
        {filteredSections.length === 0 ? (
          <div className={`p-10 text-center rounded-3xl border ${isDark ? "bg-black/20 border-white/10" : "bg-slate-50 border-slate-200"}`}>
            <p className="text-base font-bold opacity-60">No sections match your search in this chapter.</p>
          </div>
        ) : (
          filteredSections.map((section, sIdx) => {
            const isExpanded = expandedSectionIds[section.id] ?? false;
            return (
              <div
                key={section.id}
                id={`sci-section-${section.id}`}
                className={`perf-card rounded-3xl border transition-all duration-200 overflow-hidden ${
                  isDark
                    ? "bg-[#0f172a]/85 border-white/10 shadow-[0_4px_24px_rgba(0,0,0,0.3)] hover:border-teal-500/30"
                    : "bg-white border-slate-200 shadow-md hover:border-teal-400"
                }`}

              >
                {/* Section Header */}
                <div
                  onClick={() => toggleSection(section.id)}
                  className={`p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer select-none transition-colors ${
                    isDark ? "hover:bg-white/[0.02]" : "hover:bg-slate-50/70"
                  }`}
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-mono font-black border ${
                        isDark ? "bg-teal-500/15 text-teal-400 border-teal-500/30" : "bg-teal-100 text-teal-950 font-bold border-teal-300"
                      }`}>
                        {sIdx + 1} / {filteredSections.length}
                      </span>
                      <span className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border ${colors.badge}`}>
                        {currentMeta.discipline}
                      </span>
                    </div>
                    <h3 className={`text-xl sm:text-2xl font-black tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>
                      {section.heading}
                    </h3>
                    {section.subheading && (
                      <p className={`text-xs sm:text-sm font-medium ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                        {section.subheading}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3 shrink-0 self-end sm:self-auto">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (narration.isPlaying && narration.currentTitle === section.heading) {
                          narration.isPaused ? narration.resume() : narration.pause();
                        } else {
                          playSectionNarration(section);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 ${
                        narration.isPlaying && narration.currentTitle === section.heading
                          ? "bg-cyan-500 text-slate-950 border-cyan-400 font-black shadow-md shadow-cyan-500/30"
                          : isDark
                          ? "bg-white/5 hover:bg-cyan-500/20 text-cyan-300 border-white/10 hover:border-cyan-400/40"
                          : "bg-slate-50 hover:bg-cyan-50 text-cyan-950 border-slate-200 hover:border-cyan-300 shadow-2xs"
                      }`}
                      title={`Listen to ${section.heading}`}
                    >
                      <Volume2 className={`w-3.5 h-3.5 ${narration.isPlaying && narration.currentTitle === section.heading ? "animate-pulse text-slate-950" : "text-cyan-400"}`} />
                      <span>{narration.isPlaying && narration.currentTitle === section.heading ? (narration.isPaused ? "Paused" : "Playing") : "Listen"}</span>
                    </button>
                    <span className={`text-xs font-mono font-bold px-3 py-1.5 rounded-xl border ${colors.tag}`}>
                      {section.label}
                    </span>
                    <button className={`p-2 rounded-xl transition-colors ${isDark ? "bg-white/5 hover:bg-white/10 text-teal-400" : "bg-slate-100 hover:bg-slate-200 text-teal-700"}`}>
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Section Content */}
                {isExpanded && (
                  <div className={`px-5 sm:px-7 pb-7 pt-4 border-t space-y-6 ${
                    isDark ? "border-white/5 bg-[#090e1a]/60" : "border-slate-100 bg-slate-50/30"
                  }`}>

                    {/* Main Explanation */}
                    <div className={`p-5 sm:p-6 rounded-2xl border ${
                      isDark ? "bg-black/35 border-white/8 text-slate-200" : "bg-white border-slate-200 text-slate-800 shadow-xs"
                    }`}>
                      <div className="flex items-center gap-2 mb-4">
                        <BookOpen className={`w-4 h-4 shrink-0 ${isDark ? "text-teal-400" : "text-teal-700"}`} />
                        <span className={`text-xs font-mono font-bold uppercase tracking-wider ${isDark ? "text-teal-400" : "text-teal-900 font-extrabold"}`}>
                          NCERT Concept — Step by Step from Scratch
                        </span>
                      </div>
                      <div className="text-sm sm:text-base leading-relaxed space-y-1 font-normal prose-sci">
                        <PremiumMathRenderer content={section.explanation} isDark={isDark} />
                      </div>
                    </div>

                    
                    {/* Embedded Official NCERT Visual Figures for this Topic */}
                    {(() => {
                      const visualAssets = getSectionDiagramAssets(currentChNo, section.id, section.heading);
                      const bioDiagram = getSectionMasterDiagram(currentChNo, section.id, section.heading);

                      if (visualAssets.length === 0 && !bioDiagram) return null;

                      return (
                        <div className={`p-5 sm:p-6 rounded-3xl border space-y-5 ${
                          isDark ? "bg-[#0b101d] border-cyan-500/20 shadow-lg shadow-cyan-950/20" : "bg-white border-cyan-200 shadow-md shadow-cyan-100/50"
                        }`}>
                          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-cyan-500/20">
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                              <h4 className={`text-sm sm:text-base font-black tracking-tight flex items-center gap-2 ${
                                isDark ? "text-cyan-400" : "text-cyan-950 font-extrabold"
                              }`}>
                                <ImageIcon className="w-4 h-4" /> Official NCERT Visual Diagrams &amp; Schematics
                              </h4>
                            </div>
                            <span className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                              isDark ? "bg-cyan-500/10 text-cyan-300 border-cyan-500/20" : "bg-cyan-100 text-cyan-950 font-bold border-cyan-300"
                            }`}>
                              {visualAssets.length > 0 ? `${visualAssets.length} Board Figures` : "Interactive Schematic"}
                            </span>
                          </div>

                          {/* Render Visual NCERT Assets Grid (Optics, Eye, Circuits) */}
                          {visualAssets.length > 0 && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {visualAssets.map((asset) => (
                                <div
                                  key={asset.id}
                                  className={`rounded-2xl border overflow-hidden transition-all duration-200 flex flex-col ${
                                    isDark ? "bg-black/50 border-white/10 hover:border-cyan-400/50" : "bg-slate-50 border-slate-200 hover:border-cyan-400 shadow-xs"
                                  }`}
                                >
                                  {/* White container for image clarity */}
                                  <div
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => {
                                      setActiveZoomAsset(asset);
                                      setZoomScale(1);
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter" || e.key === " ") {
                                        setActiveZoomAsset(asset);
                                        setZoomScale(1);
                                      }
                                    }}
                                    className="relative bg-white border-b border-slate-200 p-3 h-44 flex items-center justify-center cursor-pointer group"
                                  >
                                    <img
                                      src={asset.imageUrl}
                                      alt={asset.imageAlt}
                                      className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
                                      loading="lazy"
                                    />
                                    <div className="absolute top-2 left-2 flex items-center gap-1.5">
                                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-950 text-cyan-300">
                                        {asset.ncertFigureRef}
                                      </span>
                                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500 text-slate-950">
                                        {asset.boardMarks} Marks
                                      </span>
                                    </div>
                                    <div className="absolute bottom-2 right-2 px-2 py-1 rounded-lg bg-black/70 text-white text-[10px] font-bold flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                                      <ZoomIn className="w-3 h-3 text-cyan-300" />
                                      <span>Click to Enlarge</span>
                                    </div>
                                  </div>

                                  {/* Meta & Exam Tips */}
                                  <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                                    <div>
                                      <h5 className={`text-xs font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                                        {asset.title}
                                      </h5>
                                      {asset.objectPosition && (
                                        <div className="mt-1.5 grid grid-cols-2 gap-1 text-[11px] font-mono">
                                          <div className={`p-1.5 rounded ${isDark ? "bg-white/5 text-slate-300" : "bg-white text-slate-700 border border-slate-200"}`}>
                                            <span className={`font-bold ${isDark ? "text-cyan-400" : "text-cyan-800"}`}>Obj:</span> {asset.objectPosition}
                                          </div>
                                          <div className={`p-1.5 rounded ${isDark ? "bg-white/5 text-slate-300" : "bg-white text-slate-700 border border-slate-200"}`}>
                                            <span className={`font-bold ${isDark ? "text-emerald-400" : "text-emerald-800"}`}>Img:</span> {asset.imagePosition}
                                          </div>
                                        </div>
                                      )}
                                      {asset.natureOfImage && (
                                        <div className={`mt-1 text-[10px] font-mono ${isDark ? "text-amber-400" : "text-amber-900 font-bold"}`}>
                                          ✦ Nature: <strong>{asset.natureOfImage}</strong>
                                        </div>
                                      )}
                                    </div>

                                    {(asset.examinerAlert || asset.markingTip) && (
                                      <div className={`mt-2 p-2 rounded-xl text-[11px] leading-relaxed border ${
                                        isDark ? "bg-amber-500/10 border-amber-500/20 text-amber-200" : "bg-amber-50 border-amber-300 text-amber-950 font-medium"
                                      }`}>
                                        <span className={`font-bold ${isDark ? "text-amber-400" : "text-amber-800 font-extrabold"}`}>💡 Exam Tip:</span> {asset.examinerAlert || asset.markingTip}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Render Biological / Physical Master Schematic */}
                          {bioDiagram && (
                            <div className={`p-4 sm:p-5 rounded-2xl border space-y-4 ${
                              isDark ? "bg-black/40 border-white/10" : "bg-slate-50 border-slate-200"
                            }`}>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <h5 className={`text-sm font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                                    {bioDiagram.title}
                                  </h5>
                                  <p className={`text-[11px] font-mono ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                                    {bioDiagram.ncertFigureRef} • {bioDiagram.boardFrequency}
                                  </p>
                                </div>
                                {onOpenDiagrams && (
                                  <button
                                    onClick={() => onOpenDiagrams(currentChNo)}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
                                      isDark
                                        ? "bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border-cyan-500/30"
                                        : "bg-cyan-100 hover:bg-cyan-200 text-cyan-950 font-bold border-cyan-300"
                                    }`}
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    <span>Interactive Ray / Lab View</span>
                                  </button>
                                )}
                              </div>

                              <p className={`text-xs leading-relaxed ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                                {bioDiagram.description}
                              </p>

                              {/* Interactive Anatomical SVG Vector Schematic */}
                              <div className={`w-full my-3 overflow-hidden rounded-2xl border transition-all ${
                                isDark ? "bg-[#060a14] border-white/10" : "bg-white border-slate-200 shadow-sm"
                              }`}>
                                <BiologyVisualSchematic
                                  id={getBioSchematicId(bioDiagram.id)}
                                  title={bioDiagram.title}
                                  isDark={isDark}
                                />
                              </div>

                              {/* Interactive Anatomical Labels */}
                              {bioDiagram.labels && bioDiagram.labels.length > 0 && (
                                <div className="space-y-2 pt-2 border-t border-white/5">
                                  <span className={`text-[11px] font-mono font-bold uppercase tracking-wider ${isDark ? "text-teal-400" : "text-teal-900 font-extrabold"}`}>
                                    Click any component to inspect board marking significance:
                                  </span>
                                  <div className="flex flex-wrap gap-1.5">
                                    {bioDiagram.labels.map((lbl) => (
                                      <button
                                        key={lbl.id}
                                        onClick={() => setActiveBioPin(activeBioPin === lbl.id ? null : lbl.id)}
                                        className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition-all border ${
                                          activeBioPin === lbl.id
                                            ? "bg-teal-500 text-slate-950 border-teal-400 shadow-sm"
                                            : isDark
                                            ? "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10"
                                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                                        }`}
                                      >
                                        {lbl.name}
                                      </button>
                                    ))}
                                  </div>

                                  {activeBioPin && (() => {
                                    const pin = bioDiagram.labels.find((l) => l.id === activeBioPin);
                                    if (!pin) return null;
                                    return (
                                      <div className={`mt-2 p-3 rounded-xl border text-xs leading-relaxed animate-in fade-in slide-in-from-top-1 ${
                                        isDark ? "bg-teal-950/40 border-teal-500/30 text-teal-100" : "bg-teal-50 border-teal-300 text-teal-950"
                                      }`}>
                                        <div className={`font-bold font-mono text-[11px] uppercase mb-1 ${isDark ? "text-teal-300" : "text-teal-900 font-extrabold"}`}>
                                          📍 {pin.name} — Anatomical Function
                                        </div>
                                        <p>{pin.description}</p>
                                        <div className={`mt-1.5 pt-1.5 border-t text-[11px] ${isDark ? "border-teal-500/20 text-amber-300" : "border-teal-200 text-amber-900 font-semibold"}`}>
                                          <strong>Board Exam Key:</strong> {pin.boardSignificance}
                                        </div>
                                      </div>
                                    );
                                  })()}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })()}

{/* Key Formulas / Points */}
                    {section.formulasOrKeyPoints && section.formulasOrKeyPoints.length > 0 && (
                      <div className="space-y-3">
                        <h4 className={`text-xs sm:text-sm font-mono font-bold uppercase tracking-wider flex items-center gap-2 ${
                          isDark ? "text-amber-400" : "text-amber-900 font-extrabold"
                        }`}>
                          <Target className="w-4 h-4" />
                          Board-Critical Formulas &amp; Key Points
                        </h4>
                        <div className="space-y-3">
                          {section.formulasOrKeyPoints.map((fp, fIdx) => (
                            <div key={fIdx} className={`p-5 rounded-2xl border ${
                              isDark ? "bg-amber-950/15 border-amber-500/20" : "bg-amber-50/70 border-amber-200 shadow-xs"
                            }`}>
                              <div className={`text-xs font-mono font-black uppercase tracking-wider mb-3 ${isDark ? "text-amber-400" : "text-amber-900"}`}>
                                📐 {fp.title}
                              </div>
                              <div className={`text-sm leading-relaxed ${isDark ? "text-amber-100/90" : "text-amber-950 font-medium"}`}>
                                <PremiumMathRenderer content={fp.content} isDark={isDark} />
                              </div>
                              {fp.note && (
                                <div className={`mt-3 pt-3 border-t border-dashed flex items-start gap-2 text-xs ${
                                  isDark ? "border-amber-800/40 text-amber-300" : "border-amber-300 text-amber-950 font-medium"
                                }`}>
                                  <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                  <span><strong>Topper Note:</strong> {fp.note}</span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Step-by-Step Guide */}
                    {section.stepByStepGuide && section.stepByStepGuide.length > 0 && (
                      <div className="space-y-3">
                        <h4 className={`text-xs sm:text-sm font-mono font-bold uppercase tracking-wider flex items-center gap-2 ${
                          isDark ? "text-emerald-400" : "text-emerald-900 font-extrabold"
                        }`}>
                          <ListChecks className="w-4 h-4" />
                          CBSE Answer Template — Step-by-Step
                        </h4>
                        <div className="space-y-3">
                          {section.stepByStepGuide.map((step) => (
                            <div key={step.stepNo} className={`p-5 rounded-2xl border flex items-start gap-4 ${
                              isDark ? "bg-emerald-950/20 border-emerald-500/20" : "bg-emerald-50/60 border-emerald-200"
                            }`}>
                              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-mono font-black text-sm border ${
                                isDark ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400" : "bg-emerald-100 border-emerald-300 text-emerald-950"
                              }`}>
                                {step.stepNo}
                              </div>
                              <div className="flex-1 space-y-1.5">
                                <div className={`font-bold text-sm ${isDark ? "text-emerald-300" : "text-emerald-950 font-black"}`}>
                                  {step.title}
                                </div>
                                <div className={`text-sm leading-relaxed ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                                  {step.action}
                                </div>
                                {step.proTip && (
                                  <div className={`flex items-start gap-1.5 text-xs mt-1 ${isDark ? "text-teal-400" : "text-teal-800 font-semibold"}`}>
                                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                    <span><strong>Pro Tip:</strong> {step.proTip}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Examiner Traps */}
                    {section.examinerTraps && section.examinerTraps.length > 0 && (
                      <div className="space-y-3">
                        <h4 className={`text-xs sm:text-sm font-mono font-bold uppercase tracking-wider flex items-center gap-2 ${
                          isDark ? "text-rose-400" : "text-rose-900 font-extrabold"
                        }`}>
                          <Shield className="w-4 h-4" />
                          CBSE Examiner Traps — Marks Deduction Warnings
                        </h4>
                        <div className="space-y-3">
                          {section.examinerTraps.map((trap, tIdx) => (
                            <div key={tIdx} className={`p-5 rounded-2xl border space-y-2 ${
                              isDark ? "bg-rose-950/20 border-rose-800/35" : "bg-rose-50 border-rose-200"
                            }`}>
                              <div className="flex items-start gap-3">
                                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                                <div className="space-y-2 flex-1">
                                  <div className={`text-sm font-semibold ${isDark ? "text-rose-200" : "text-rose-900"}`}>
                                    <strong>❌ Trap:</strong> {trap.trap}
                                  </div>
                                  <div className={`text-sm ${isDark ? "text-emerald-300" : "text-emerald-800"}`}>
                                    <strong>✅ Correct:</strong> {trap.correction}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* =========================================================================
          OFFICIAL CBSE LEVELED BOARD SOLVED EXAMPLES (1M, 2M–3M, 4M–5M CASE STUDIES)
          ========================================================================= */}
      {chapterExamples.length > 0 && (
        <div id="sci-solved-examples" className="space-y-5 my-6 scroll-mt-24">
          <div className={`p-6 sm:p-7 rounded-3xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all ${
            isDark
              ? "bg-gradient-to-r from-teal-950/40 via-[#0a1524] to-cyan-950/30 border-teal-500/30"
              : "bg-gradient-to-r from-teal-50/90 via-cyan-50/60 to-emerald-50/70 border-teal-200 shadow-sm"
          }`}>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`p-2 rounded-xl border ${
                  isDark ? "bg-teal-500/20 text-teal-400 border-teal-500/30" : "bg-teal-100 text-teal-800 border-teal-300"
                }`}>
                  <Target className="w-5 h-5" />
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-mono font-black uppercase tracking-wider bg-teal-500 text-slate-950">
                  Official CBSE Board Leveled Examples
                </span>
                <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full border ${
                  isDark ? "bg-white/5 border-white/10 text-teal-300" : "bg-white border-slate-200 text-teal-900"
                }`}>
                  {chapterExamples.length} Board Solved Questions
                </span>
              </div>
              <h3 className={`text-xl sm:text-2xl font-black tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>
                Step-by-Step Scoring Distribution &amp; Examiner Traps
              </h3>
              <p className={`text-xs sm:text-sm ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                NCERT board standard questions leveled from 1 Mark Objective to 5 Mark Case Studies with exact marking criteria.
              </p>
            </div>

            <button
              onClick={toggleAllExampleSolutions}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
                isDark
                  ? "bg-white/5 border-white/10 text-teal-300 hover:bg-white/10"
                  : "bg-white border-slate-300 text-teal-950 hover:bg-slate-100 shadow-xs"
              }`}
            >
              <span>
                {filteredChapterExamples.every(e => revealedExampleSolutions[e.id])
                  ? "Hide All Marking Schemes"
                  : "Show All Marking Schemes"}
              </span>
            </button>
          </div>

          {/* Level Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-xs font-mono font-bold uppercase tracking-wider mr-1 flex items-center gap-1.5 ${
              isDark ? "text-slate-400" : "text-slate-600"
            }`}>
              <Filter className={`w-3.5 h-3.5 ${isDark ? "text-teal-400" : "text-teal-700"}`} /> Filter Level:
            </span>
            {[
              { id: "all", label: `All Questions (${chapterExamples.length})` },
              { id: "level1", label: `Level 1: 1M Foundation (${chapterExamples.filter(e => e.level.includes("Level 1")).length})` },
              { id: "level2", label: `Level 2: 2M–3M Board Standard (${chapterExamples.filter(e => e.level.includes("Level 2")).length})` },
              { id: "level3", label: `Level 3: 4M–5M Case Study (${chapterExamples.filter(e => e.level.includes("Level 3")).length})` },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setExamplesLevelFilter(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  examplesLevelFilter === tab.id
                    ? "bg-teal-500 text-slate-950 border-teal-400 font-black shadow-sm"
                    : isDark
                    ? "bg-white/5 border-white/10 text-slate-300 hover:text-white"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Questions Grid */}
          <div className="space-y-4">
            {displayedChapterExamples.map((ex, idx) => {
              const isRevealed = revealedExampleSolutions[ex.id] ?? false;
              const isL1 = ex.level.includes("Level 1");
              const isL2 = ex.level.includes("Level 2");

              return (
                <div
                  key={ex.id}
                  className={`p-6 rounded-3xl border transition-all ${
                    isDark
                      ? "bg-[#0b1220]/90 border-white/10 hover:border-teal-500/30"
                      : "bg-white border-slate-200 shadow-sm hover:border-teal-400"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold border ${
                        isL1
                          ? isDark ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" : "bg-emerald-100 text-emerald-900 border-emerald-300"
                          : isL2
                          ? isDark ? "bg-amber-500/20 text-amber-300 border-amber-500/30" : "bg-amber-100 text-amber-900 border-amber-300"
                          : isDark ? "bg-purple-500/20 text-purple-300 border-purple-500/30" : "bg-purple-100 text-purple-900 border-purple-300"
                      }`}>
                        {ex.level}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold border ${
                        isDark ? "bg-teal-500/20 text-teal-300 border-teal-500/30" : "bg-teal-100 text-teal-900 border-teal-300"
                      }`}>
                        Question {idx + 1}
                      </span>
                    </div>

                    <span className={`px-3 py-1 rounded-xl text-xs font-mono font-black border self-start sm:self-auto ${
                      isDark ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" : "bg-emerald-100 text-emerald-950 border-emerald-300"
                    }`}>
                      {ex.marks} Mark{ex.marks > 1 ? "s" : ""}
                    </span>
                  </div>

                  {/* Question Statement */}
                  <div className={`py-4 text-base sm:text-lg font-bold leading-relaxed ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}>
                    <PremiumMathRenderer content={ex.question} isDark={isDark} />
                  </div>

                  {/* Toggle Solution Button */}
                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => toggleExampleSolution(ex.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-2 ${
                        isRevealed
                          ? "bg-teal-500 text-slate-950 border-teal-400 font-black shadow-xs"
                          : isDark
                          ? "bg-white/5 border-white/10 text-teal-300 hover:bg-white/10"
                          : "bg-slate-100 border-slate-200 text-teal-900 hover:bg-slate-200"
                      }`}
                    >
                      <span>{isRevealed ? "Hide Marking Scheme & Solution ▲" : "View Step Marking Scheme & Solution ▼"}</span>
                    </button>
                  </div>

                  {/* Solution & Scheme Accordion */}
                  {isRevealed && (
                    <div className="mt-4 pt-4 border-t border-white/10 space-y-4 animate-fade-in">
                      {/* Step-by-Step Scoring Distribution */}
                      <div className="space-y-2.5">
                        <span className={`text-xs font-mono font-bold uppercase tracking-wider block ${
                          isDark ? "text-teal-400" : "text-teal-800 font-extrabold"
                        }`}>
                          Official Step-by-Step Solution Breakdown:
                        </span>
                        <div className="space-y-2">
                          {ex.solutionSteps.map((step, sIdx) => (
                            <div
                              key={sIdx}
                              className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                                isDark ? "bg-white/[0.03] border-white/10" : "bg-slate-50 border-slate-200"
                              }`}
                            >
                              <span className={`w-6 h-6 rounded-md flex items-center justify-center font-mono font-bold text-xs shrink-0 mt-0.5 ${
                                isDark ? "bg-teal-500/20 text-teal-400" : "bg-teal-100 text-teal-950 border border-teal-300"
                              }`}>
                                {sIdx + 1}
                              </span>
                              <div className={`text-sm leading-relaxed ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                                <PremiumMathRenderer content={step} isDark={isDark} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Key Takeaway */}
                      {ex.keyTakeaway && (
                        <div className={`p-4 rounded-2xl border flex items-start gap-3 ${
                          isDark ? "bg-amber-950/20 border-amber-500/30 text-amber-200" : "bg-amber-50 border-amber-300 text-amber-950"
                        }`}>
                          <Lightbulb className={`w-5 h-5 shrink-0 mt-0.5 ${isDark ? "text-amber-400" : "text-amber-600"}`} />
                          <div className="text-xs sm:text-sm leading-relaxed">
                            <span className={`font-bold block mb-0.5 ${isDark ? "text-amber-400" : "text-amber-900 font-black"}`}>💡 Key Takeaway (Board Golden Rule):</span>
                            <span>{ex.keyTakeaway}</span>
                          </div>
                        </div>
                      )}

                      {/* Examiner Trap */}
                      {ex.examinerTrap && (
                        <div className={`p-4 rounded-2xl border flex items-start gap-3 ${
                          isDark ? "bg-rose-950/20 border-rose-500/30 text-rose-200" : "bg-rose-50 border-rose-300 text-rose-950"
                        }`}>
                          <AlertTriangle className={`w-5 h-5 shrink-0 mt-0.5 ${isDark ? "text-rose-400" : "text-rose-600"}`} />
                          <div className="text-xs sm:text-sm leading-relaxed">
                            <span className={`font-bold block mb-0.5 ${isDark ? "text-rose-400" : "text-rose-900 font-black"}`}>⚠️ CBSE Examiner Trap (Marks Deduction Warning):</span>
                            <span>{ex.examinerTrap}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Show More / Show All Pagination Controls */}
          {filteredChapterExamples.length > displayedChapterExamples.length && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              <button
                onClick={() => setExampleDisplayLimit(prev => Math.min(prev + 8, filteredChapterExamples.length))}
                className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold border transition-all cursor-pointer shadow-sm flex items-center gap-2 ${
                  isDark
                    ? "bg-teal-500/20 border-teal-500/40 text-teal-300 hover:bg-teal-500/30"
                    : "bg-teal-50 border-teal-300 text-teal-900 hover:bg-teal-100"
                }`}
              >
                <span>Load More Solved Examples ({filteredChapterExamples.length - displayedChapterExamples.length} remaining) ▼</span>
              </button>
              <button
                onClick={() => setExampleDisplayLimit(filteredChapterExamples.length)}
                className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                  isDark
                    ? "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                    : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <span>Show All ({filteredChapterExamples.length})</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          DOPAMINE PRACTICE SPRINT: 3-MINUTE RAPID BOARD CHECK (+XP REWARD)
          ========================================================================= */}
      {chapterSprintQuestions.length > 0 && (
        <div id="sci-sprint-section" className={`p-6 sm:p-8 rounded-3xl border space-y-5 my-6 transition-all scroll-mt-24 ${
          isDark
            ? "bg-gradient-to-br from-[#081326] via-[#0b172a] to-[#060e1d] border-teal-500/30 shadow-[0_12px_40px_rgba(20,184,166,0.12)]"
            : "bg-gradient-to-br from-teal-50/90 via-white to-emerald-50/80 border-teal-300 shadow-md"
        }`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black uppercase tracking-wider bg-emerald-500 text-slate-950">
                  3-Minute Dopamine Sprint
                </span>
                <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                  isDark ? "bg-teal-950/60 text-teal-300 border-teal-500/30" : "bg-teal-100 text-teal-900 border-teal-300"
                }`}>
                  Chapter {currentChNo} Board Mastery
                </span>
              </div>
              <h3 className={`text-xl sm:text-2xl font-black tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>
                Lock In What You Just Learned (+50 XP)
              </h3>
              <p className={`text-xs ${isDark ? "text-zinc-400" : "text-slate-600"}`}>
                Answer 3 quick board questions. Instant feedback, no penalty, high dopamine!
              </p>
            </div>

            <div className={`px-4 py-2 rounded-2xl border flex items-center gap-2 shrink-0 ${
              isDark ? "bg-black/40 border-white/10" : "bg-white border-slate-200 shadow-xs"
            }`}>
              <Flame className={`w-4 h-4 ${isDark ? "text-amber-400" : "text-amber-600"}`} />
              <span className={`text-xs font-mono font-bold ${isDark ? "text-amber-400" : "text-amber-900 font-extrabold"}`}>
                Sprint Score: {Object.keys(sprintAnswers).filter(id => {
                  const q = chapterSprintQuestions.find(item => item.id === id);
                  return q && sprintAnswers[id] === q.correctOption;
                }).length} / {chapterSprintQuestions.length} Correct
              </span>
            </div>
          </div>

          {/* Sprint Questions Grid */}
          <div className="space-y-4 pt-2">
            {chapterSprintQuestions.map((q, qIdx) => {
              const selectedOpt = sprintAnswers[q.id];
              const isAnswered = selectedOpt !== undefined;
              const isCorrect = isAnswered && selectedOpt === q.correctOption;

              return (
                <div
                  key={q.id}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                    isCorrect
                      ? isDark
                        ? "bg-emerald-950/25 border-emerald-500/50 shadow-xs"
                        : "bg-emerald-50 border-emerald-300 shadow-xs"
                      : isAnswered
                      ? isDark
                        ? "bg-rose-950/20 border-rose-500/40"
                        : "bg-rose-50 border-rose-300"
                      : isDark
                      ? "bg-black/35 border-white/10 hover:border-white/20"
                      : "bg-white border-slate-200 shadow-2xs hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <span className={`w-6 h-6 rounded-xl flex items-center justify-center text-xs font-mono font-black shrink-0 ${
                      isCorrect
                        ? "bg-emerald-500 text-slate-950"
                        : isAnswered
                        ? "bg-rose-500 text-white"
                        : isDark
                        ? "bg-white/10 text-white"
                        : "bg-slate-200 text-slate-800"
                    }`}>
                      {qIdx + 1}
                    </span>
                    <div className={`flex-1 text-xs sm:text-sm font-semibold leading-relaxed ${isDark ? "text-slate-200" : "text-slate-900"}`}>
                      <PremiumMathRenderer content={q.question} isDark={isDark} />
                    </div>
                  </div>

                  {/* Options */}
                  {q.options && q.options.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                      {q.options.map((opt, optIdx) => {
                        const isThisSelected = selectedOpt === optIdx;
                        const isThisCorrect = optIdx === q.correctOption;

                        return (
                          <button
                            key={optIdx}
                            disabled={isAnswered}
                            onClick={() => {
                              setSprintAnswers(prev => ({ ...prev, [q.id]: optIdx }));
                            }}
                            className={`p-3 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-start gap-2 ${
                              isAnswered
                                ? isThisCorrect
                                  ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold shadow-xs"
                                  : isThisSelected
                                  ? "bg-rose-500/20 border-rose-500 text-rose-300"
                                  : "opacity-40 border-transparent text-slate-500"
                                : isDark
                                ? "bg-white/5 border-white/10 hover:border-teal-400/50 hover:bg-white/10 text-slate-200"
                                : "bg-slate-50 border-slate-200 hover:border-teal-500 hover:bg-slate-100 text-slate-800"
                            }`}
                          >
                            <span className="font-mono font-bold uppercase text-[10px] opacity-70">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            <span className="flex-1">{opt}</span>
                            {isAnswered && isThisCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Instant Feedback Callout */}
                  {isAnswered && (
                    <div className="mt-3 pt-3 border-t border-white/10 space-y-1.5 animate-fade-in text-xs">
                      {isCorrect ? (
                        <p className={`font-bold flex items-center gap-1.5 ${isDark ? "text-emerald-400" : "text-emerald-800 font-extrabold"}`}>
                          <CheckCircle2 className="w-4 h-4" /> Correct! +25 XP awarded.
                        </p>
                      ) : (
                        <p className={`font-bold flex items-center gap-1.5 ${isDark ? "text-rose-400" : "text-rose-800 font-extrabold"}`}>
                          <AlertTriangle className="w-4 h-4" /> Incorrect. Correct Answer: {q.answer || `Option ${String.fromCharCode(65 + (q.correctOption || 0))}`}
                        </p>
                      )}
                      {q.examinerNote && (
                        <p className={`text-[11px] leading-relaxed p-2.5 rounded-xl border ${
                          isDark ? "bg-amber-500/10 border-amber-500/20 text-amber-200" : "bg-amber-50 border-amber-300 text-amber-950 font-medium"
                        }`}>
                          <strong>💡 CBSE Examiner Trap:</strong> {q.examinerNote}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============= CHAPTER NAV FOOTER ============= */}
      <div className={`p-5 sm:p-6 rounded-3xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
        isDark ? "bg-black/30 border-white/10" : "bg-white border-slate-200 shadow-sm"
      }`}>
        {prevChapter ? (
          <button
            onClick={() => handleSelectChapter(prevChapter.no)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer w-full sm:w-auto justify-center ${
              isDark ? "border-white/10 hover:border-teal-400/40 text-slate-300 hover:text-white" : "border-slate-200 hover:border-teal-400 text-slate-700 bg-slate-50 hover:bg-slate-100"
            }`}
          >
            <ArrowLeft className={`w-4 h-4 ${isDark ? "text-teal-400" : "text-teal-700"}`} />
            <span>Prev: Ch {prevChapter.no} — {prevChapter.shortName}</span>
          </button>
        ) : <div className="hidden sm:block" />}

        {onOpenQuestionBank && (
          <button
            onClick={() => onOpenQuestionBank(currentChNo)}
            className="px-6 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-teal-500/20 w-full sm:w-auto"
          >
            <Sparkles className="w-4 h-4" />
            <span>Practice Chapter {currentChNo} Questions →</span>
          </button>
        )}

        {nextChapter ? (
          <button
            onClick={() => handleSelectChapter(nextChapter.no)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer w-full sm:w-auto justify-center ${
              isDark ? "border-white/10 hover:border-teal-400/40 text-slate-300 hover:text-white" : "border-slate-200 hover:border-teal-400 text-slate-700 bg-slate-50 hover:bg-slate-100"
            }`}
          >
            <span>Next: Ch {nextChapter.no} — {nextChapter.shortName}</span>
            <ArrowRight className={`w-4 h-4 ${isDark ? "text-teal-400" : "text-teal-700"}`} />
          </button>
        ) : <div className="hidden sm:block" />}
      </div>

      {/* =========================================================================
          FULL-SCREEN HIGH-RESOLUTION DIAGRAM ZOOM & INSPECTION MODAL
          ========================================================================= */}
      {activeZoomAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className={`w-full max-w-4xl max-h-[90vh] rounded-3xl border overflow-hidden flex flex-col shadow-2xl ${
              isDark ? "bg-[#0b0f19] border-white/20 text-white" : "bg-white border-slate-300 text-slate-900"
            }`}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-slate-900/80">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-cyan-500 text-slate-950">
                  {activeZoomAsset.ncertFigureRef}
                </span>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white">{activeZoomAsset.title}</h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Ch {activeZoomAsset.chapterNo} • {activeZoomAsset.category} • {activeZoomAsset.boardMarks} Marks ({activeZoomAsset.boardFrequency})
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setZoomScale((s) => Math.max(0.6, s - 0.2))}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setZoomScale(1)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
                  title="Reset Zoom"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setZoomScale((s) => Math.min(2.5, s + 0.2))}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveZoomAsset(null)}
                  className="p-2 rounded-xl bg-red-500/20 hover:bg-red-500 text-white transition-all cursor-pointer ml-2"
                  title="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* White viewing well */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 flex items-center justify-center min-h-[300px] overflow-hidden">
                <img
                  src={activeZoomAsset.imageUrl}
                  alt={activeZoomAsset.imageAlt}
                  style={{ transform: `scale(${zoomScale})` }}
                  className="max-h-[380px] w-auto max-w-full object-contain transition-transform duration-150 select-none"
                />
              </div>

              {/* Ray Tracing & Exam Properties */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {activeZoomAsset.objectPosition && (
                  <div className={`p-4 rounded-2xl border ${isDark ? "bg-white/5 border-white/10" : "bg-slate-50 border-slate-200"}`}>
                    <span className={`text-[11px] font-mono uppercase font-bold block mb-1 ${isDark ? "text-cyan-400" : "text-cyan-900 font-extrabold"}`}>Object Position</span>
                    <span className="text-sm font-semibold">{activeZoomAsset.objectPosition}</span>
                  </div>
                )}
                {activeZoomAsset.imagePosition && (
                  <div className={`p-4 rounded-2xl border ${isDark ? "bg-white/5 border-white/10" : "bg-slate-50 border-slate-200"}`}>
                    <span className={`text-[11px] font-mono uppercase font-bold block mb-1 ${isDark ? "text-emerald-400" : "text-emerald-900 font-extrabold"}`}>Image Position</span>
                    <span className="text-sm font-semibold">{activeZoomAsset.imagePosition}</span>
                  </div>
                )}
                {activeZoomAsset.natureOfImage && (
                  <div className={`p-4 rounded-2xl border ${isDark ? "bg-white/5 border-white/10" : "bg-slate-50 border-slate-200"}`}>
                    <span className={`text-[11px] font-mono uppercase font-bold block mb-1 ${isDark ? "text-amber-400" : "text-amber-900 font-extrabold"}`}>Nature &amp; Size</span>
                    <span className="text-sm font-semibold">{activeZoomAsset.natureOfImage}</span>
                  </div>
                )}
              </div>

              {/* Key Ray Rule & Examiner Tip */}
              {activeZoomAsset.keyRule && (
                <div className={`p-4 rounded-2xl border ${isDark ? "bg-cyan-950/20 border-cyan-500/30 text-cyan-100" : "bg-cyan-50 border-cyan-200 text-cyan-950"}`}>
                  <h4 className={`text-xs font-mono uppercase font-black tracking-wider mb-1 ${isDark ? "text-cyan-400" : "text-cyan-900 font-bold"}`}>
                    ✦ Mandatory Ray Tracing Rule
                  </h4>
                  <p className="text-xs sm:text-sm leading-relaxed">{activeZoomAsset.keyRule}</p>
                </div>
              )}

              {(activeZoomAsset.examinerAlert || activeZoomAsset.markingTip) && (
                <div className={`p-4 rounded-2xl border ${isDark ? "bg-amber-950/20 border-amber-500/30 text-amber-100" : "bg-amber-50 border-amber-300 text-amber-950"}`}>
                  <h4 className={`text-xs font-mono uppercase font-black tracking-wider mb-1 ${isDark ? "text-amber-400" : "text-amber-900 font-bold"}`}>
                    💡 CBSE Examiner Evaluation Key &amp; Marks Breakdown
                  </h4>
                  <p className="text-xs sm:text-sm leading-relaxed">
                    {activeZoomAsset.examinerAlert} {activeZoomAsset.markingTip ? `— ${activeZoomAsset.markingTip}` : ""}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Mini-Player for continuous audio while reading & scrolling */}
      {narration.isSupported && (
        <ConceptAudioPlayer
          isDark={isDark}
          isPlaying={narration.isPlaying}
          isPaused={narration.isPaused}
          isLoadingAudio={narration.isLoadingAudio}
          currentTitle={narration.currentTitle}
          progressPercent={narration.progressPercent}
          currentChunkIndex={narration.currentChunkIndex}
          totalChunks={narration.totalChunks}
          currentSpokenText={narration.currentSpokenText}
          playbackRate={narration.playbackRate}
          volume={narration.volume}
          voices={narration.voices}
          selectedVoiceId={narration.selectedVoiceId}
          lectureMode={narration.lectureMode}
          onToggleLectureMode={narration.setLectureMode}
          onPlay={() => narration.speak(getChapterFullText(), currentChapter.title)}
          onPause={narration.pause}
          onResume={narration.resume}
          onStop={narration.stop}
          onChangeRate={narration.changeRate}
          onChangeVoice={narration.changeVoice}
          onVolumeChange={narration.setVolume}
          isFloating={true}
        />
      )}

    </div>
  );
}
