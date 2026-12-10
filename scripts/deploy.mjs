// 构建并把 dist/ 强推到 gh-pages 分支（GitHub Pages 从该分支发布）。用法：npm run deploy
import { execSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const sh = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });
const rev = execSync('git rev-parse --short HEAD').toString().trim();
const remote = execSync('git remote get-url origin').toString().trim();
sh('npm run build');
const dir = mkdtempSync(join(tmpdir(), 'driftport-pages-'));
try {
  cpSync('dist', dir, { recursive: true });
  writeFileSync(join(dir, '.nojekyll'), '');
  sh('git init -q -b gh-pages', dir);
  sh('git -c core.autocrlf=false add -A', dir);
  sh(`git commit -qm "deploy: ${rev}"`, dir);
  sh(`git push -qf ${remote} gh-pages`, dir);
  console.log(`已发布 ${rev} → gh-pages`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
