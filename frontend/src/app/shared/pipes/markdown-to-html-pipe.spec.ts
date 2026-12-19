import { TestBed } from '@angular/core/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { MarkdownToHtmlPipe } from './markdown-to-html-pipe';

describe('MarkdownToHtmlPipe', () => {
  const render = (s: string) => {
    const pipe = new MarkdownToHtmlPipe(TestBed.inject(DomSanitizer));
    // SafeHtml wraps the string; read it back for assertions
    return (pipe.transform(s) as any).changingThisBreaksApplicationSecurity as string;
  };

  it('converts bold and line breaks', () => {
    expect(render('**a**\nb')).toBe('<strong>a</strong><br>b');
  });

  it('escapes raw HTML', () => {
    expect(render('<img src=x onerror=alert(1)>')).not.toContain('<img');
  });
});
