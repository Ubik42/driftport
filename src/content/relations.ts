// NPC 关系网。a/b 为 Persona.id。AI 可据此提高对 rival 的针对概率、降低对 friend 的攻击，
// 台词模块可在 taunt/idle 中引用。

export type RelationKind = 'rival' | 'friend' | 'mentor';

export interface Relation {
  a: string;
  b: string;
  kind: RelationKind; // mentor：a 是 b 的师长
  note: string;
}

export const RELATIONS: Relation[] = [
  { a: 'jia_hu', b: 'li_xiaoman', kind: 'rival', note: '黎小满截走了贾斛最大的一单云丝生意，老秤一提她就酸。' },
  { a: 'yue_zheng', b: 'liu_miao', kind: 'rival', note: '柳缈的讽刺诗《铁闩谣》传遍雾市，岳铮记恨至今。' },
  { a: 'mo_ding', b: 'yue_zheng', kind: 'rival', note: '岳铮当年以卫所名义拆了莫钉的飞桥，莫钉一直记着。' },
  { a: 'wen_gui', b: 'ling_sa', kind: 'mentor', note: '闻晷教过凌飒星图导航，凌飒至今欠他一份作业。' },
  { a: 'tan_ming', b: 'yue_zheng', kind: 'friend', note: '同守东堤的老战友，檀鸣是唯一能劝住岳铮的人。' },
  { a: 'mo_ding', b: 'ling_sa', kind: 'friend', note: '莫钉免费替凌飒修补逆风号。' },
  { a: 'liu_miao', b: 'li_xiaoman', kind: 'friend', note: '雾市搭档，合伙卖"内幕诗"。' },
];

/** 查询两名 NPC 的关系（无序）。 */
export function getRelation(x: string, y: string): Relation | undefined {
  return RELATIONS.find((r) => (r.a === x && r.b === y) || (r.a === y && r.b === x));
}
