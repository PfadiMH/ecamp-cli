/** Minimal HTML <-> text helpers for eCamp rich text (tiptap HTML: p, br, strong, em, u, ul/ol/li). */

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" }

export function htmlToText(html: string | null | undefined): string {
  if (!html) return ''
  let s = unwrapListParagraphs(html)
  s = s.replace(/<br\s*\/?>/gi, '\n')
  s = s.replace(/<li[^>]*>/gi, '\n- ')
  s = s.replace(/<\/(p|div|h[1-6]|ul|ol)>/gi, '\n')
  s = s.replace(/<[^>]+>/g, '')
  s = s.replace(/&(#?\w+);/g, (m, e) => ENTITIES[e] ?? (e.startsWith('#') ? String.fromCharCode(Number(e.slice(1))) : m))
  return s
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/**
 * Plain text / light markdown to eCamp HTML. Lines starting with "- " or "* " become bullet lists,
 * "1. " numbered lists, blank lines separate paragraphs, **bold** and *italic* are kept.
 * Input that already looks like HTML (starts with "<") is passed through unchanged.
 */
export function textToHtml(text: string): string {
  const t = text.replace(/\r\n/g, '\n').trim()
  if (!t) return ''
  if (/^<[a-z]/i.test(t)) return t
  const inline = (s: string) =>
    esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
  const out: string[] = []
  const blocks = t.split(/\n\s*\n/)
  for (const b of blocks) {
    const lines = b.split('\n')
    if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
      out.push('<ul>' + lines.map((l) => `<li><p>${inline(l.replace(/^\s*[-*]\s+/, ''))}</p></li>`).join('') + '</ul>')
    } else if (lines.every((l) => /^\s*\d+[.)]\s+/.test(l))) {
      out.push('<ol>' + lines.map((l) => `<li><p>${inline(l.replace(/^\s*\d+[.)]\s+/, ''))}</p></li>`).join('') + '</ol>')
    } else {
      out.push(`<p>${lines.map(inline).join('<br>')}</p>`)
    }
  }
  return out.join('')
}

export function truncate(s: string, n: number): string {
  if (!n || s.length <= n) return s
  return s.slice(0, n - 1).trimEnd() + '…'
}

/** HTML to the light markdown `textToHtml` understands (bold, italic, lists, paragraphs). Round-trips. */
export function htmlToMarkdown(html: string | null | undefined): string {
  if (!html) return ''
  let s = unwrapListParagraphs(html)
  s = s.replace(/<(strong|b)>(.*?)<\/\1>/gis, '**$2**')
  s = s.replace(/<(em|i)>(.*?)<\/\1>/gis, '*$2*')
  s = s.replace(/<ol[^>]*>(.*?)<\/ol>/gis, (_m, inner: string) => {
    let n = 0
    return '\n\n' + inner.replace(/<li[^>]*>/gi, () => `\n${++n}. `) + '\n\n'
  })
  s = s.replace(/<ul[^>]*>(.*?)<\/ul>/gis, (_m, inner: string) => '\n\n' + inner.replace(/<li[^>]*>/gi, '\n- ') + '\n\n')
  s = s.replace(/<\/li>/gi, '')
  s = s.replace(/<br\s*\/?>/gi, '\n')
  s = s.replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
  s = s.replace(/<\/?p[^>]*>/gi, (m) => (m.startsWith('</') ? '' : ''))
  s = s.replace(/<[^>]+>/g, '')
  s = s.replace(/&(#?\w+);/g, (m, e) => ENTITIES[e] ?? (e.startsWith('#') ? String.fromCharCode(Number(e.slice(1))) : m))
  return s
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^(\d+\. |- )(.*)\n\n(?=\d+\. |- )/gm, '$1$2\n')
    .trim()
}

/** tiptap wraps list item text in <p>: <li><p>x</p></li> -> <li>x</li> */
function unwrapListParagraphs(html: string): string {
  return html.replace(/<li([^>]*)>\s*<p[^>]*>/gi, '<li$1>').replace(/<\/p>\s*<\/li>/gi, '</li>')
}
