export type StateId = "q0" | "q1" | "q2";

export interface Transition {
  from: string;
  symbol: string;
  to: string[];
}

export interface Timeline {
  id: string;
  name: string;
  path: string[]; // sequence of states visited, e.g. ["q0", "q0", "q1", "q2"]
  status: "active" | "accepted" | "dead";
  lastLabel?: string;
}

export interface SimulationStep {
  stepIndex: number;
  symbolRead: string | null;
  activeStates: string[];
  activeTimelines: Timeline[];
}

export interface SubsetRow {
  label: string; // e.g., "A"
  states: string[]; // e.g., ["q0"]
  statesStr: string; // e.g., "{q0}"
  on0: {
    targetStates: string[];
    targetStatesStr: string;
    targetLabel: string;
  };
  on1: {
    targetStates: string[];
    targetStatesStr: string;
    targetLabel: string;
  };
  isAcceptance: boolean;
}

export interface DfaState {
  id: string; // e.g., "A"
  label: string; // e.g., "A = {q0}"
  states: string[];
  isAcceptance: boolean;
}

export interface DfaTransition {
  from: string; // "A"
  to: string; // "B"
  symbol: string; // "0" | "1"
}

export interface Exercise {
  id: string;
  title: string;
  description: string;
  targetString: string;
  expectedResult: "accept" | "reject";
  difficulty: "Básico" | "Medio" | "Avanzado";
  hint: string;
}

export interface TutorialStep {
  id: number;
  title: string;
  description: string;
  demoString: string;
  highlightedNode?: string;
  conditionDescription: string;
}

export interface SessionAnalytics {
  errorCount: number;
  visitedStatesSet: string[];
  totalTimeSeconds: number;
  solvedExercisesCount: number;
  correctAnswersCount: number;
  grade: number;
}

