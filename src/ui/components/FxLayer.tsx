// 全屏动效覆盖层（pointer-events: none）。
// 一次性精灵由 src/ui/fx/director.ts 按事件队列编排；这里提供根节点、React 精灵（角色/建筑卡面）与常驻标记（雾环、掮客印记）。
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { RoleId } from '../../engine/types';
import { CardFrame } from '../../art';
import { audio } from '../../audio';
import { BuildingArt, RolePortrait } from '../adapters/art';
import { getBuildingDef, ROLE_BY_ID } from '../adapters/engine';
import { clockBox, type Box } from '../fx/anchors';
import { reactSpriteStore, removeReactSprite, setFxRoot, type ReactSprite } from '../fx/stage';
import { useGame } from '../store';
import '../fx/fx.css';

function SpriteView({ s }: { s: ReactSprite }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let alive = true;
    let anims: Animation[] = [];
    const done = () => {
      if (alive) removeReactSprite(s.id);
    };
    try {
      anims = s.play(el);
    } catch {
      anims = [];
    }
    if (!anims.length) done();
    else Promise.all(anims.map((a) => a.finished)).then(done, done);
    const maxMs = anims.reduce((m, a) => Math.max(m, Number(a.effect?.getComputedTiming().endTime ?? 0)), 0);
    const t = setTimeout(done, maxMs + 800);
    return () => {
      alive = false;
      clearTimeout(t);
      anims.forEach((a) => a.cancel());
    };
  }, [s]);

  if (s.kind === 'role' || s.kind === 'roleMini') {
    const r = ROLE_BY_ID[s.role];
    return (
      <div ref={ref} className={`dpfx dpfx-rolecard${s.kind === 'roleMini' ? ' is-mini' : ''}${s.kind === 'role' && s.silenced ? ' is-silenced' : ''}`}>
        <div className="dpfx-rolecard-art">
          <RolePortrait role={s.role} silenced={s.kind === 'role' && s.silenced} />
        </div>
        <div className="dpfx-rolecard-name">
          <span className="dpfx-rolecard-order">{r?.order ?? ''}</span>
          {r?.name ?? s.role}
        </div>
      </div>
    );
  }
  let def: ReturnType<typeof getBuildingDef> | null = null;
  try {
    def = getBuildingDef(s.defId);
  } catch {
    def = null;
  }
  return (
    <div ref={ref} className="dpfx dpfx-buildcard">
      <CardFrame suit={def?.suit ?? 'trade'} cost={def?.cost ?? 0} name={def?.name ?? s.defId} width={84}>
        <BuildingArt defId={s.defId} />
      </CardFrame>
    </div>
  );
}

/** 每 300ms 重新测量锚点（布局可能变化），值不变时不触发渲染。 */
function useClockBox(role: RoleId | null): Box | null {
  const [box, setBox] = useState<Box | null>(null);
  useEffect(() => {
    if (!role) return;
    let last = '';
    const measure = () => {
      const b = clockBox(role);
      const key = b ? `${Math.round(b.x)},${Math.round(b.y)},${Math.round(b.w)}` : '';
      if (key !== last) {
        last = key;
        setBox(b);
      }
    };
    measure();
    const id = setInterval(measure, 300);
    window.addEventListener('resize', measure);
    return () => {
      clearInterval(id);
      window.removeEventListener('resize', measure);
    };
  }, [role]);
  return role ? box : null;
}

/** 常驻标记：被雾封角色的雾环、掮客点名角色的印记。 */
function PersistentMarks() {
  const phase = useGame((s) => s.game?.phase);
  const silenced = useGame((s) => (s.game?.phase === 'action' ? s.game.silencedRole : null));
  const marked = useGame((s) => (s.game?.phase === 'action' ? s.game.brokerTarget : null));
  const fogBox = useClockBox(silenced ?? null);
  const markBox = useClockBox(marked ?? null);
  if (phase !== 'action') return null;
  return (
    <>
      {fogBox && (
        <div
          className="dpfx-mark-fog"
          style={{ transform: `translate(${fogBox.x}px, ${fogBox.y}px) translate(-50%, -50%)`, width: Math.max(56, fogBox.w * 1.5), height: Math.max(56, fogBox.w * 1.5) }}
        />
      )}
      {markBox && (
        <div className="dpfx-mark-seal" style={{ transform: `translate(${markBox.right - 6}px, ${markBox.top + 6}px) translate(-50%, -50%) rotate(-12deg)` }}>
          <b>印</b>
        </div>
      )}
    </>
  );
}

export function FxLayer() {
  const rootRef = useRef<HTMLDivElement>(null);
  const sprites = useSyncExternalStore(reactSpriteStore.subscribe, reactSpriteStore.get, reactSpriteStore.get);

  useLayoutEffect(() => {
    setFxRoot(rootRef.current);
    return () => setFxRoot(null);
  }, []);

  useEffect(() => {
    audio.setAmbientActive(true);
    return () => audio.setAmbientActive(false);
  }, []);

  return (
    <div className="dpfx-layer" aria-hidden>
      <PersistentMarks />
      {sprites.map((s) => (
        <SpriteView key={s.id} s={s} />
      ))}
      {/* 命令式精灵容器：不放 React 子节点 */}
      <div ref={rootRef} className="dpfx-stage" />
    </div>
  );
}
