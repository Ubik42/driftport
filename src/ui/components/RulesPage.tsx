import { RolePortrait, TableBackground } from '../adapters/art';
import { MARVEL_QUICKREF, NEWBIE_TIPS, ROLE_QUICKREF, RULE_SECTIONS } from '../adapters/content';
import { SUIT_COLOR, SUIT_LABEL } from '../labels';
import { useGame } from '../store';

export function RulesPage() {
  const setScreen = useGame((s) => s.setScreen);
  return (
    <div className="rules-screen">
      <div className="table-bg">
        <TableBackground />
      </div>
      <div className="rules-card">
        <div className="rules-head">
          <h1>规则说明</h1>
          <button type="button" className="btn btn-gold" onClick={() => setScreen('menu')}>
            返回
          </button>
        </div>
        <nav className="rules-toc">
          {RULE_SECTIONS.map((s) => (
            <a key={s.id} href={`#rule-${s.id}`}>
              {s.title}
            </a>
          ))}
          <a href="#rule-roles">角色</a>
          <a href="#rule-marvels">奇观</a>
          <a href="#rule-tips">新手提示</a>
        </nav>
        <div className="rules-body">
          {RULE_SECTIONS.map((s) => (
            <section key={s.id} id={`rule-${s.id}`}>
              <h2>{s.title}</h2>
              {s.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {s.bullets && (
                <ul>
                  {s.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
              {s.id === 'suits' && (
                <p>
                  {(['trade', 'shrine', 'academy', 'guard', 'marvel'] as const).map((k) => (
                    <span key={k} className="suit-dot" style={{ ['--suit' as string]: SUIT_COLOR[k] }}>
                      {SUIT_LABEL[k]}
                    </span>
                  ))}
                </p>
              )}
            </section>
          ))}

          <section id="rule-roles">
            <h2>角色</h2>
            <div className="role-ref">
              {ROLE_QUICKREF.map((r) => (
                <div key={r.id} className="role-ref-item">
                  <div className="role-ref-art">
                    <RolePortrait role={r.id} />
                  </div>
                  <div>
                    <div className="role-ref-name">
                      <span className="role-ref-order">{r.order}</span>
                      {r.name}
                      {r.suit && (
                        <span className="suit-dot" style={{ ['--suit' as string]: SUIT_COLOR[r.suit] }}>
                          {SUIT_LABEL[r.suit]}
                        </span>
                      )}
                    </div>
                    <p>{r.ability}</p>
                    <p className="muted small">提示：{r.tip}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="rule-marvels">
            <h2>奇观</h2>
            <table className="rules-table">
              <thead>
                <tr>
                  <th>名称</th>
                  <th>费用</th>
                  <th>效果</th>
                </tr>
              </thead>
              <tbody>
                {MARVEL_QUICKREF.map((m) => (
                  <tr key={m.id}>
                    <td>{m.name}</td>
                    <td>{m.cost}</td>
                    <td>{m.effect}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section id="rule-tips">
            <h2>新手提示</h2>
            <ul>
              {NEWBIE_TIPS.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
            <h2>快捷键</h2>
            <p>
              <kbd>G</kbd> 拿金 · <kbd>D</kbd> 抽牌 · <kbd>E</kbd> 结束回合 · 观战时 <kbd>空格</kbd> 暂停/继续 · <kbd>Esc</kbd> 关闭弹层
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
