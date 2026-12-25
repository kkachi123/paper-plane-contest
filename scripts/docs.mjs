// 구조도 문서(docs/architecture.md, docs/behavior.md)를 확대해서 볼 수 있는 페이지(dist-docs/index.html)로 만든다. 내용은 문서 한 곳에만 둔다.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const read = (f) => readFileSync(join(root, 'docs', f), 'utf8');

const slug = (t) => t.trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');
const escape = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (t) => escape(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
const cells = (line) => line.split('|').slice(1, -1).map((c) => inline(c.trim()));
const row = (tag, line) => `<tr>${cells(line).map((c) => `<${tag}>${c}</${tag}>`).join('')}</tr>`;

let title = '';
let diagrams = 0;
const nav = [];

/** 빈 줄로 나뉜 덩어리 하나를 HTML로 바꾼다. 이 문서가 쓰는 문법(제목, 문단, 표, mermaid)만 다룬다. */
const block = (b) => {
  if (b.startsWith('# ')) {
    title = b.slice(2);
    return '';
  }
  if (b.startsWith('## ')) {
    const name = b.slice(3);
    nav.push(`<a href="#${slug(name)}">${inline(name)}</a>`);
    return `<h2 id="${slug(name)}">${inline(name)}</h2>`;
  }
  if (b.startsWith('### ')) return `<h3>${inline(b.slice(4))}</h3>`;
  if (b.startsWith('```mermaid')) {
    const source = b.split('\n').slice(1, -1).join('\n');
    return `<div class="dia" data-dia="${++diagrams}"><div class="tools"><button type="button" data-z="-1" aria-label="축소">−</button><button type="button" data-z="1" aria-label="확대">+</button><span>버튼이나 두 손가락으로 확대, 밀어서 이동</span></div><div class="canvas"></div><script type="text/plain">\n${source}\n</script></div>`;
  }
  if (b.startsWith('|')) {
    const [head, , ...body] = b.split('\n');
    return `<div class="scroll"><table><thead>${row('th', head)}</thead><tbody>${body.map((l) => row('td', l)).join('\n')}</tbody></table></div>`;
  }
  return `<p>${inline(b)}</p>`;
};

/** 행동 패턴 문서는 마지막 장이 된다: 제목을 한 단계씩 낮추고, 문서끼리의 링크는 글자만 남긴다. */
const chapter = (md) => md.replace(/^(#{1,2}) /gm, '#$1 ').replace(/\[([^\]]+)\]\(architecture\.md\)/g, '$1');

const content = `${read('architecture.md').trim()}\n\n${chapter(read('behavior.md')).trim()}`.split(/\n{2,}/).map(block).join('\n');
const fill = { title, nav: nav.join(''), content };
mkdirSync(join(root, 'dist-docs'), { recursive: true });
writeFileSync(join(root, 'dist-docs/index.html'), read('page.html').replace(/\{\{(\w+)\}\}/g, (_, k) => fill[k]));
console.log(`built ${title}: ${diagrams} diagrams`);
