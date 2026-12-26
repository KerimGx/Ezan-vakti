import type { Game, GSetup } from '../sim/sim'; import type { CivId } from '../sim/data';
export interface Mission { id: string; civ: CivId; year: string; name: string; text: string; diff: number; setup: () => GSetup; init: (g: Game) => void; tick: (g: Game) => void }
export const MISSIONS: Mission[] = [];
export function missionHook(_g: Game, _loaded: boolean): (g: Game) => void { return () => { }; }
