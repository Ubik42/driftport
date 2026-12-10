export type { LineTrigger, Persona, PersonaTraits } from './types';
export { PERSONAS } from './personas';
export { RELATIONS, getRelation } from './relations';
export type { Relation, RelationKind } from './relations';
export { RULE_SECTIONS, ROLE_QUICKREF, MARVEL_QUICKREF, NEWBIE_TIPS } from './rules';
export type { RuleSection, RoleQuickRef, MarvelQuickRef } from './rules';
export { GAME_TITLE, GAME_TITLE_EN, GAME_SUBTITLE, ROLE_FLAVOR, SUIT_FLAVOR, LOADING_TIPS } from './flavor';
export type { SuitFlavor } from './flavor';

import type { Persona } from './types';
import { PERSONAS } from './personas';

export const PERSONA_BY_ID: Record<string, Persona> = Object.fromEntries(PERSONAS.map((p) => [p.id, p]));

/** 填充台词占位符 {target} {role} {gold}；未提供的占位符原样保留。 */
export function fillLine(template: string, vars: { target?: string; role?: string; gold?: number | string }): string {
  return template.replace(/\{(target|role|gold)\}/g, (m, key: 'target' | 'role' | 'gold') => {
    const v = vars[key];
    return v === undefined ? m : String(v);
  });
}
