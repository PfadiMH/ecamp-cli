import { describe, expect, it } from 'vitest'
import { htmlToMarkdown, htmlToText, textToHtml } from '../../src/html'

describe('html helpers', () => {
  it('converts light markdown to eCamp HTML', () => {
    expect(textToHtml('Hallo **Welt**')).toBe('<p>Hallo <strong>Welt</strong></p>')
    expect(textToHtml('- a\n- b')).toBe('<ul><li><p>a</p></li><li><p>b</p></li></ul>')
    expect(textToHtml('1. a\n2. b')).toBe('<ol><li><p>a</p></li><li><p>b</p></li></ol>')
    expect(textToHtml('a\nb\n\nc')).toBe('<p>a<br>b</p><p>c</p>')
    expect(textToHtml('<p>raw</p>')).toBe('<p>raw</p>')
    expect(textToHtml('1 < 2 & 3')).toBe('<p>1 &lt; 2 &amp; 3</p>')
  })

  it('renders HTML as plain text', () => {
    expect(htmlToText('<p>Gruppen <strong>nie</strong> allein.</p><ul><li><p>Set</p></li><li><p>Handy</p></li></ul>')).toBe(
      'Gruppen nie allein.\n\n- Set\n- Handy',
    )
    expect(htmlToText('<p>a&amp;b&nbsp;c</p>')).toBe('a&b c')
  })

  it('round-trips markdown through HTML', () => {
    for (const md of ['Hallo **Welt** und *du*', '- a\n- b', 'Absatz\n\n1. eins\n2. zwei', 'x\ny']) {
      expect(htmlToMarkdown(textToHtml(md))).toBe(md)
    }
  })
})
