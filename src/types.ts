export type ScriptMode = "lat" | "cyr";

export type VoicePresetId = "scholar" | "crisp" | "warm";

export type AppView =
  | "map"
  | "lesson"
  | "concept"
  | "test"
  | "homework"
  | "exam"
  | "achievements"
  | "admin"
  | "certificate"
  | "check";

export type MathToken =
  | { t: "txt"; v: string }
  | { t: "hl"; v: string }
  | { t: "fr"; n: string; d: string }
  | { t: "rt"; v: string }
  | { t: "sup"; b: string; e: string }
  | { t: "sub"; b: string; e: string }
  | { t: "sys"; lines: string[] };

export interface BoardLine {
  tokens: MathToken[];
  kind?: "q" | "ai" | "no" | "normal";
  graph?: "fraction" | "balance" | "proportion" | "root" | "parabola";
}

export interface LessonStep {
  id: string;
  phase: string;
  narration: string;
  lines: BoardLine[];
  interactive?: {
    type: "input" | "mcq";
    prompt: string;
    answer: string;
    options?: string[];
    hint: string;
    correctNarration: string;
    wrongNarration: string;
    rewardCoins: number;
  };
}

export interface QuizQuestion {
  id: string;
  question: MathToken[];
  options: string[];
  answerIndex: number;
  solution: MathToken[];
  graph?: "fraction" | "balance" | "proportion" | "root" | "parabola";
}

export interface ConceptSection {
  id: string;
  title: string;
  body: string;
  highlight?: boolean;
}

export interface StationStepMeta {
  id: string;
  kind: "lesson" | "concept" | "test" | "homework" | "exam";
  title: string;
  subtitle: string;
  coins: number;
}

export interface Station {
  id: string;
  order: number;
  name: string;
  region: string;
  tagline: string;
  description: string;
  x: number; // percent 0..100
  y: number; // percent 0..100
  image: string;
  graph: "fraction" | "balance" | "proportion" | "root" | "parabola";
  steps: StationStepMeta[];
  lesson: LessonStep[];
  concept: {
    title: string;
    summary: string;
    formula: MathToken[];
    sections: ConceptSection[];
  };
  test: QuizQuestion[];
  homework: QuizQuestion[];
  exam: QuizQuestion[];
}

export interface HistoryEntry {
  id: string;
  date: string;
  stationName: string;
  kind: string;
  score: string;
  coins: number;
}

export interface ProgressState {
  studentName: string;
  script: ScriptMode;
  voicePreset: VoicePresetId;
  voiceSpeed?: number;
  soundEnabled: boolean;
  coinValueSom: number;
  coins: number;
  completedSteps: string[]; // `${stationId}:${stepId}`
  scores: Record<string, number>; // `${stationId}:${stepId}` -> pct
  history: HistoryEntry[];
  unlockedAchievements: string[];
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  coins: number;
  conditionLabel: string;
}
