// 美术总览调试页。
import type { CSSProperties, ReactNode } from 'react';
import type { RoleId, Suit } from '../engine/types';
import { BUILDINGS } from '../engine/data/buildings';
import { GOLD, INK, SERIF_FONT, SUIT_COLORS } from './palette';
import { ROLE_ART_META, RolePortrait } from './RolePortrait';
import { BuildingArt } from './BuildingArt';
import { MARVEL_IDS, MARVEL_NAMES, MarvelArt } from './MarvelArt';
import { CardBack, CardFrame } from './CardFrame';
import { NPC_ART_NAMES, NPC_IDS, NpcPortrait, type NpcMood } from './NpcPortrait';
import { CardIcon, ClockOrderBadge, CoinStack, CrownKey, CrownSeatIcon, FogIcon, GoldIcon, KeyIcon, SealIcon, SuitIcon } from './icons';
import { TableBackground } from './TableBackground';
import { ASTROLABE_SLOT_DIAMETER, ASTROLABE_SLOT_POSITIONS, ASTROLABE_SLOT_RADIUS, AstrolabeDial, BankPile, DeckPile, TableTop } from './table';

const ROLES: RoleId[] = ['mistwalker', 'broker', 'cartographer', 'harbormaster', 'oracle', 'scholar', 'engineer', 'warden'];
const MOODS: NpcMood[] = ['neutral', 'happy', 'angry', 'smug'];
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

/** 桌面组合示例：议会桌 + 星盘 + 槽位上的角色徽章 + 银行 + 牌堆。 */
function TableDemo() {
  const W = 960;
  const H = 600;
  const dial = 380;
  const slots = ASTROLABE_SLOT_POSITIONS(8, dial * ASTROLABE_SLOT_RADIUS);
  const badge = Math.round(dial * ASTROLABE_SLOT_DIAMETER) - 4;
  const dialX = W / 2 - dial / 2;
  const dialY = H * 0.44 - dial / 2;
  return (
    <div style={{ position: 'relative', width: W, height: H }}>
      <TableTop width={W} height={H} style={{ position: 'absolute', inset: 0 }} />
      <div style={{ position: 'absolute', left: dialX, top: dialY, width: dial, height: dial, transform: 'scaleY(0.86)' }}>
        <AstrolabeDial size={dial} pointerAngle={135} activeSlot={3} />
        {slots.map((p, i) => (
          <div key={i} style={{ position: 'absolute', left: dial / 2 + p.x - badge / 2, top: dial / 2 + p.y - badge / 2 }}>
            <RolePortrait role={ROLES[i]} size={badge} silenced={i === 4} />
          </div>
        ))}
      </div>
      <BankPile size={150} style={{ position: 'absolute', left: 120, top: 250 }} />
      <DeckPile count={48} width={84} style={{ position: 'absolute', right: 140, top: 200 }} />
    </div>
  );
}

export function ArtGallery({ withBackground = true }: { withBackground?: boolean }) {
  return (
    <div style={{ ...page, background: withBackground ? 'transparent' : INK.night }}>
      {withBackground && <TableBackground style={{ position: 'fixed' }} />}
      <div style={{ position: 'relative' }}>
        <h1 style={{ color: GOLD.light, margin: 0, letterSpacing: 4 }}>浮港议会 · 美术总览</h1>

        <h2 style={h2}>角色卡面 RolePortrait variant="card"（含雾封）</h2>
        <div style={row}>
          {ROLES.map((r) => (
            <RolePortrait key={r} role={r} variant="card" size={150} />
          ))}
        </div>
        <div style={{ ...row, marginTop: 12 }}>
          <RolePortrait role="oracle" variant="card" size={150} silenced />
          <RolePortrait role="scholar" variant="card" size={150} silenced />
          <RolePortrait role="warden" variant="card" size={110} showLabel={false} />
        </div>

        <h2 style={h2}>角色徽章 RolePortrait variant="badge"（96 / 64 / 雾封）</h2>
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

        <h2 style={h2}>NPC 肖像 NpcPortrait（neutral / happy / angry / smug / speaking）</h2>
        <div style={row}>
          {NPC_IDS.map((n) => (
            <Cell key={n} label={`${n} ${NPC_ART_NAMES[n]}`}>
              <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end' }}>
                <NpcPortrait id={n} size={112} />
                {MOODS.slice(1).map((m) => (
                  <NpcPortrait key={m} id={n} mood={m} size={72} />
                ))}
                <NpcPortrait id={n} size={72} speaking />
              </div>
            </Cell>
          ))}
        </div>

        <h2 style={h2}>桌面 TableTop + AstrolabeDial + BankPile + DeckPile</h2>
        <TableDemo />
        <div style={{ ...row, marginTop: 12 }}>
          <Cell label="AstrolabeDial 240">
            <AstrolabeDial size={240} pointerAngle={45} activeSlot={1} />
          </Cell>
          <Cell label="BankPile count 8 / 30 / 60">
            <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
              <BankPile size={90} count={8} />
              <BankPile size={110} count={30} />
              <BankPile size={130} count={60} />
            </div>
          </Cell>
          <Cell label="DeckPile 0 / 8 / 30 / 66">
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
              {[0, 8, 30, 66].map((c) => (
                <DeckPile key={c} count={c} width={70} />
              ))}
            </div>
          </Cell>
        </div>

        <h2 style={h2}>卡牌 CardFrame + BuildingArt（BUILDINGS 全部 {BUILDINGS.length} 种）</h2>
        {(['trade', 'shrine', 'academy', 'guard', 'marvel'] as Suit[]).map((s) => (
          <div key={s} style={{ ...row, marginBottom: 14 }}>
            {BUILDINGS.filter((b) => b.suit === s).map((b) => (
              <Cell key={b.id} label={b.id}>
                <CardFrame suit={b.suit} cost={b.cost} name={b.name} width={140} text={b.text}>
                  <BuildingArt defId={b.id} suit={b.suit} />
                </CardFrame>
              </Cell>
            ))}
          </div>
        ))}
        <div style={row}>
          <CardFrame suit="marvel" cost={6} name="漂流船坞" width={180} text="计分时，每拥有 1 座费用 ≤2 的建筑 +1 分。">
            <BuildingArt defId="drift_dock" suit="marvel" />
          </CardFrame>
          <CardBack width={140} />
          <CardFrame suit="guard" cost={3} name="风炮台" width={90}>
            <BuildingArt defId="guard_gale_battery" suit="guard" />
          </CardFrame>
          <CardFrame suit="trade" cost={2} name="背面" width={64} faceDown />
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

        <h2 style={h2}>建筑插画小图（64px）</h2>
        <div style={{ ...row, gap: 6 }}>
          {BUILDINGS.map((b) => (
            <BuildingArt key={b.id} defId={b.id} suit={b.suit} size={64} />
          ))}
        </div>

        <h2 style={h2}>图标（48 / 32 / 20）</h2>
        <div style={row}>
          {(
            [
              ['金币', (z: number) => <GoldIcon size={z} />],
              ['金币堆', (z: number) => <CoinStack size={z} count={5} />],
              ['手牌', (z: number) => <CardIcon size={z} />],
              ['潮汐钥匙', (z: number) => <KeyIcon size={z} />],
              ['持钥标记', (z: number) => <CrownKey size={z} />],
              ['掮客印记', (z: number) => <SealIcon size={z} />],
              ['议席', (z: number) => <CrownSeatIcon size={z} />],
              ['雾', (z: number) => <FogIcon size={z} />],
            ] as [string, (z: number) => ReactNode][]
          ).map(([label, f]) => (
            <Cell key={label} label={label}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
                {f(48)}
                {f(32)}
                {f(20)}
              </div>
            </Cell>
          ))}
        </div>
        <div style={{ ...row, marginTop: 12 }}>
          {(['trade', 'shrine', 'academy', 'guard', 'marvel'] as Suit[]).map((s) => (
            <Cell key={s} label={SUIT_COLORS[s].name}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
                <SuitIcon suit={s} size={48} />
                <SuitIcon suit={s} size={32} />
                <SuitIcon suit={s} size={20} />
              </div>
            </Cell>
          ))}
        </div>
        <div style={{ ...row, marginTop: 12 }}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <ClockOrderBadge key={n} n={n} size={40} active={n === 4} />
          ))}
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <ClockOrderBadge key={`s${n}`} n={n} size={22} active={n === 4} />
          ))}
        </div>
      </div>
    </div>
  );
}
