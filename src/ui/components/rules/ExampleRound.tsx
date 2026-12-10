// 规则手册"示例回合"图解：一个 5 人局的一轮，从选角到守望官征调。
import type { ReactNode } from 'react';
import type { RoleId, Suit } from '../../../engine/types';
import { FogIcon, GoldIcon, KeyIcon, NpcPortrait, RolePortrait, SuitIcon } from '../../../art';
import { SUIT_COLOR } from '../../labels';

function Role({ id, fog, dim }: { id: RoleId; fog?: boolean; dim?: boolean }) {
  return (
    <span className={`dp-ex-role${dim ? ' is-dim' : ''}`}>
      <RolePortrait role={id} size="100%" silenced={fog} />
    </span>
  );
}
function Npc({ id }: { id: string }) {
  return (
    <span className="dp-ex-npc">
      <NpcPortrait id={id} size="100%" />
    </span>
  );
}
function Bld({ suit, cost, crossed }: { suit: Suit; cost: number; crossed?: boolean }) {
  return (
    <span className={`dp-ex-bld${crossed ? ' is-crossed' : ''}`} style={{ borderColor: SUIT_COLOR[suit] }}>
      <SuitIcon suit={suit} size={18} />
      <b>{cost}</b>
    </span>
  );
}
const Arrow = () => <span className="dp-ex-arrow">→</span>;

interface Step {
  n: string;
  title: string;
  art: ReactNode;
  text: ReactNode;
}

const STEPS: Step[] = [
  {
    n: '一',
    title: '准备与移除',
    art: (
      <>
        <span className="dp-ex-back" />
        <Role id="cartographer" dim />
        <Arrow />
        <span className="dp-ex-count">剩 6 张</span>
      </>
    ),
    text: '5 人局：洗混 8 张角色，面朝下移除 1 张（谁也看不到），面朝上移除 1 张——这轮是织图师，大家都知道它不在场。',
  },
  {
    n: '二',
    title: '依次暗选',
    art: (
      <>
        <span className="dp-ex-key">
          <KeyIcon size="100%" />
        </span>
        <Npc id="npc_1" />
        <span className="dp-ex-count">6 张</span>
        <Arrow />
        <Npc id="npc_2" />
        <span className="dp-ex-count">5 张</span>
        <Arrow />
        <span className="dp-ex-you">你</span>
        <span className="dp-ex-count">4 张</span>
      </>
    ),
    text: '贾斛持潮汐钥匙，第一个从 6 张里挑；岳铮从 5 张里挑；轮到你时剩 4 张。你手里一把便宜建筑，便拿了营造师。',
  },
  {
    n: '三',
    title: '钟序 1 · 雾行者',
    art: (
      <>
        <Npc id="npc_2" />
        <Role id="mistwalker" />
        <Arrow />
        <span className="dp-ex-fog">
          <FogIcon size={22} />
        </span>
        <Role id="harbormaster" fog />
      </>
    ),
    text: '岳铮揭示雾行者。他猜贾斛满城商埠、必拿港督，于是宣告雾封"港督"，然后另抽 1 张牌。',
  },
  {
    n: '四',
    title: '钟序 2 · 掮客：无人应答',
    art: (
      <>
        <Role id="broker" dim />
        <span className="dp-ex-q">？</span>
      </>
    ),
    text: '没有人持有掮客——它就是面朝下移除的那张。呼叫跳过，这个事实所有人都看得到。',
  },
  {
    n: '五',
    title: '钟序 4 · 港督被雾封',
    art: (
      <>
        <Npc id="npc_1" />
        <Role id="harbormaster" fog />
        <Arrow />
        <span className="dp-ex-key">
          <KeyIcon size="100%" />
        </span>
        <span className="dp-ex-x">
          <SuitIcon suit="trade" size={18} /> 收入 ✕
        </span>
      </>
    ),
    text: '贾斛果然是港督，但被雾封：他照样拿走钥匙、照常行动建造，却拿不到 +1 金和商埠收入。',
  },
  {
    n: '六',
    title: '钟序 7 · 你是营造师',
    art: (
      <>
        <span className="dp-ex-you">你</span>
        <Role id="engineer" />
        <Arrow />
        <span className="dp-ex-gold">
          <GoldIcon size={20} />
          +2 +1
        </span>
        <Bld suit="shrine" cost={1} />
        <Bld suit="academy" cost={3} />
      </>
    ),
    text: '你揭示营造师，先拿 2 金（基础行动），再得 1 金。本回合可建两座且每座便宜 1（最低 1）：1 费风祠仍付 1，3 费星学只付 2。',
  },
  {
    n: '七',
    title: '钟序 8 · 守望官征调',
    art: (
      <>
        <Npc id="npc_5" />
        <Role id="warden" />
        <Arrow />
        <Bld suit="shrine" cost={1} crossed />
        <span className="dp-ex-gold">
          <GoldIcon size={20} />
          付 0
        </span>
      </>
    ),
    text: '凌飒是守望官，支付（费用 − 1）= 0 金，征调了你刚建的 1 费风祠。便宜的楼最怕守望官——除非这轮你拿风祭司。',
  },
];

export function ExampleRound() {
  return (
    <ol className="dp-example">
      {STEPS.map((s) => (
        <li key={s.n} className="dp-ex-step">
          <span className="dp-ex-n">{s.n}</span>
          <div className="dp-ex-main">
            <h4>{s.title}</h4>
            <div className="dp-ex-art">{s.art}</div>
            <p>{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
