// 美术总览调试页。
import type { CSSProperties, ReactNode } from 'react';
import type { RoleId, Suit } from '../engine/types';
import { GOLD, INK, SERIF_FONT, SUIT_COLORS } from './palette';
import { ROLE_ART_META, RolePortrait } from './RolePortrait';
import { BuildingArt } from './BuildingArt';
import { MARVEL_IDS, MARVEL_NAMES, MarvelArt } from './MarvelArt';
import { CardFrame } from './CardFrame';
import { NPC_ART_NAMES, NPC_IDS, NpcPortrait, type NpcMood } from './NpcPortrait';
import { CardIcon, ClockOrderBadge, CrownSeatIcon, FogIcon, GoldIcon, KeyIcon, SuitIcon } from './icons';
import { TableBackground } from './TableBackground';

const ROLES: RoleId[] = ['mistwalker', 'broker', 'cartographer', 'harbormaster', 'oracle', 'scholar', 'engineer', 'warden'];
const BASIC_SUITS: Exclude<Suit, 'marvel'>[] = ['trade', 'shrine', 'academy', 'guard'];
const MOODS: NpcMood[] = ['neutral', 'happy', 'angry', 'smug'];
const SAMPLE_NAMES: Record<Exclude<Suit, 'marvel'>, string[]> = {
  trade: ['集市', '货栈', '汇兑所', '云港码头', '香料行', '商会大厅'],
  shrine: ['风铃亭', '祈风塔', '云祠', '回廊', '圣泉', '风神殿'],
  academy: ['观星台', '书院', '天文塔', '图书馆', '星象馆', '学宫'],
  guard: ['哨塔', '兵营', '城门', '烽火台', '要塞', '箭楼'],
};

const page: CSSProperties = { position: 'relative', minHeight: '100vh', color: '#e8e0cc', fontFamily: SERIF_FONT, padding: 24, boxSizing: 'border-box' };
const h2: CSSProperties = { color: GOLD.light, fontSize: 20, margin: '28px 0 12px', borderBottom: `1px solid ${GOLD.dark}`, paddingBottom: 6 };
const row: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'flex-end' };
const cap: CSSProperties = { fontSize: 12, color: '#c8bfa8', textAlign: 'center', marginTop: 4 };

function Cell({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {children}
      {label && <div style={cap}>{label}</div>}
    </div>
  );
}

export function ArtGallery({ withBackground = true }: { withBackground?: boolean }) {
  return (
    <div style={{ ...page, background: withBackground ? 'transparent' : INK.night }}>
      {withBackground && <TableBackground style={{ position: 'fixed' }} />}
      <div style={{ position: 'relative' }}>
        <h1 style={{ color: GOLD.light, margin: 0, letterSpacing: 4 }}>浮港议会 · 美术总览</h1>

        <h2 style={h2}>角色肖像 RolePortrait（96 / 64 / 雾封）</h2>
        <div style={row}>
          {ROLES.map((r) => (
            <Cell key={r} label={ROLE_ART_META[r].name}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
                <RolePortrait role={r} size={96} />
                <RolePortrait role={r} size={64} />
                <RolePortrait role={r} size={64} silenced />
              </div>
            </Cell>
          ))}
        </div>

        <h2 style={h2}>NPC 肖像 NpcPortrait（neutral / happy / angry / smug）</h2>
        <div style={row}>
          {NPC_IDS.map((n) => (
            <Cell key={n} label={`${n} ${NPC_ART_NAMES[n]}`}>
              <div style={{ display: 'flex', gap: 4 }}>
                <NpcPortrait id={n} size={96} />
                {MOODS.slice(1).map((m) => (
                  <NpcPortrait key={m} id={n} mood={m} size={64} />
                ))}
              </div>
            </Cell>
          ))}
        </div>

        <h2 style={h2}>卡牌 CardFrame + BuildingArt</h2>
        {BASIC_SUITS.map((s) => (
          <div key={s} style={{ ...row, marginBottom: 14 }}>
            {SAMPLE_NAMES[s].map((name, i) => (
              <CardFrame key={name} suit={s} cost={(i % 5) + 1} name={name} width={140}>
                <BuildingArt defId={`${s}_sample_${i}`} suit={s} />
              </CardFrame>
            ))}
          </div>
        ))}
        <div style={row}>
          <CardFrame suit="marvel" cost={3} name="天穹灯塔" width={140} text="计分时视为任意一种颜色。">
            <MarvelArt id="sky_lighthouse" />
          </CardFrame>
          <CardFrame suit="trade" cost={2} name="背面" width={140} faceDown />
          <CardFrame suit="guard" cost={3} name="小卡" width={90}>
            <BuildingArt defId="guard_small" suit="guard" />
          </CardFrame>
        </div>

        <h2 style={h2}>奇观 MarvelArt（12）</h2>
        <div style={row}>
          {MARVEL_IDS.map((m) => (
            <Cell key={m} label={MARVEL_NAMES[m]}>
              <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end' }}>
                <MarvelArt id={m} size={120} />
                <MarvelArt id={m} size={64} />
              </div>
            </Cell>
          ))}
        </div>

        <h2 style={h2}>程序化建筑变体（64px）</h2>
        {BASIC_SUITS.map((s) => (
          <div key={s} style={{ ...row, gap: 6, marginBottom: 8 }}>
            <span style={{ width: 40, color: SUIT_COLORS[s].light }}>{SUIT_COLORS[s].name}</span>
            {Array.from({ length: 12 }, (_, i) => (
              <BuildingArt key={i} defId={`${s}_v${i}`} suit={s} size={64} />
            ))}
          </div>
        ))}

        <h2 style={h2}>图标（32 / 20）</h2>
        <div style={row}>
          {[
            ['金币', (z: number) => <GoldIcon size={z} />],
            ['手牌', (z: number) => <CardIcon size={z} />],
            ['潮汐钥匙', (z: number) => <KeyIcon size={z} />],
            ['议席', (z: number) => <CrownSeatIcon size={z} />],
            ['雾', (z: number) => <FogIcon size={z} />],
          ].map(([label, f]) => (
            <Cell key={label as string} label={label as string}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
                {(f as (z: number) => ReactNode)(32)}
                {(f as (z: number) => ReactNode)(20)}
              </div>
            </Cell>
          ))}
          {(['trade', 'shrine', 'academy', 'guard', 'marvel'] as Suit[]).map((s) => (
            <Cell key={s} label={SUIT_COLORS[s].name}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
                <SuitIcon suit={s} size={32} />
                <SuitIcon suit={s} size={20} />
              </div>
            </Cell>
          ))}
        </div>
        <div style={{ ...row, marginTop: 12 }}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <ClockOrderBadge key={n} n={n} size={32} active={n === 4} />
          ))}
        </div>
      </div>
    </div>
  );
}
