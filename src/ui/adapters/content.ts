// 内容适配层：人设与规则说明来自 src/content。
import { PERSONAS, PERSONA_BY_ID } from '../../content';
import type { Persona } from '../../content/types';

export { PERSONAS };
export { RULE_SECTIONS, ROLE_QUICKREF, MARVEL_QUICKREF, NEWBIE_TIPS, GAME_SUBTITLE } from '../../content';

export function personaById(id: string): Persona | undefined {
  return PERSONA_BY_ID[id];
}
