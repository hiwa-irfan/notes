"""Pasting from other apps keeps the formatting, and nothing harmful gets in."""
import os,json;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
er=[];bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else repr(x)[:500]);bad+=not c
PASTE="([id,h,p,ty])=>{const x=document.getElementById(id),d=new DataTransfer();if(h)d.setData('text/html',h);d.setData('text/plain',p);if(ty)d.setData(ty,'1');x.focus();const e=new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true});x.dispatchEvent(e);return e.defaultPrevented}"
GD='<b style="font-weight:normal;" id="docs-internal-guid-1"><h1 dir="ltr" style="margin-top:20pt;margin-bottom:6pt;"><span style="font-weight:400;">Trip</span></h1><p style="margin-top:0pt;margin-bottom:0pt;"><span style="font-weight:400;">Rain </span><span style="font-weight:700;">all day</span><span style="font-weight:400;">, and </span><span style="font-style:italic;font-weight:400">cold</span></p><p style="margin-top:0pt;margin-bottom:0pt;"><span style="font-weight:400;text-decoration:line-through;">gone</span></p><br><p style="margin-top:0pt;margin-bottom:0pt;"><a href="https://www.google.com/url?q=https://example.com/a&amp;sa=D"><span style="font-weight:400;text-decoration:underline">site</span></a></p><ul><li dir="ltr" aria-level="1" style="font-weight:400"><p role="presentation"><span style="font-weight:400">one</span></p></li><ul><li aria-level="2"><p><span style="font-weight:400">inside</span></p></li></ul><li><p><span style="font-weight:400">two</span></p></li></ul></b>'
WORD='<html xmlns:o="x"><head><style>p{color:red}</style></head><body><!--StartFragment--><p class=MsoListParagraphCxSpFirst style="text-indent:-.25in;mso-list:l0 level1 lfo1"><![if !supportLists]><span style="font-family:Symbol"><span style="mso-list:Ignore">·<span>&nbsp;&nbsp; </span></span></span><![endif]>Milk<o:p></o:p></p><p class=MsoListParagraph style="mso-list:l1 level2 lfo2"><span style="mso-list:Ignore">2.<span>&nbsp; </span></span><b>Tea</b></p><p class=MsoNormal>End</p><!--EndFragment--></body></html>'
C=[('Google Docs',GD,'# Trip\n\nRain **all day**, and *cold*\n~~gone~~\n\n[site](https://example.com/a)\n\n- one\n  - inside\n- two'),
('Word',WORD,'- Milk\n  2. **Tea**\n\nEnd'),
('web page','<h2>Head <b>line</b></h2><p>A <strong>bold <em>both</em></strong> <code>x*y</code>.<br>Next line</p><blockquote><p>Said</p><p>Twice</p></blockquote><hr><ol start="3"><li>c</li><li>d<ul><li>e</li></ul></li></ol>','## Head line\n\nA **bold** ***both*** `x*y`.\nNext line\n\n> Said\n>\n> Twice\n\n---\n\n3. c\n4. d\n  - e'),
('tick boxes','<ul><li><input type="checkbox" checked> done</li><li><input type="checkbox"> not</li></ul><ul><li role="checkbox" aria-checked="true"><span style="text-decoration:line-through">doc</span></li></ul>','- [x] done\n- [ ] not\n\n- [x] doc'),
('table','<table><tr><th>Name</th><th>Cost</th></tr><tr><td>Tea|x</td><td><b>3</b></td></tr></table>','| Name | Cost |\n| --- | --- |\n| Tea/x | **3** |'),
('code','<p>Run</p><pre><button>Copy</button><code>a = 1\n  <span>b</span> = 2\n</code></pre>','Run\n\n```\na = 1\n  b = 2\n```'),
('mail lines','<div><b>Hi</b></div><div><br></div><div>line one</div><div>line two</div>','**Hi**\n\nline one\nline two'),
('Kurdish','<p dir="rtl">ئەمە <b>گرنگە</b> زۆر</p>','ئەمە **گرنگە** زۆر'),
('layout table','<table><tr><td><table><tr><td><b>A</b></td></tr></table></td><td>B</td></tr></table>','**A**\nB'),
('hostile','<p><b>ok</b><script>window.PWN=1</script><img src=x onerror="window.PWN=1"><a href="javascript:window.PWN=1">press</a></p><style>x</style>','**ok**press')]
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for w,h in((1280,800),(390,740)):
    c=b.new_context(viewport={'width':w,'height':h});g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8821/#type');g.wait_for_timeout(1200)
    val=lambda i='zt':g.input_value('#'+i)
    def clear():g.focus('#zt');g.keyboard.press('Control+a');g.keyboard.press('Delete')
    for n,html,want in C:
      clear();r=g.evaluate(PASTE,['zt',html,'plain',None]);ck(n,r and val()==want,val())
    g.wait_for_timeout(300);ck('nothing ran',g.evaluate('window.PWN')is None)
    for n,a in(('no formatting',['zt','<span style="color:red">just words</span>','just words',None]),('no html',['zt','','words',None]),('code editor',['zt','<div><b>x</b></div>','x','vscode-editor-data'])):clear();ck(n+': left to the browser',not g.evaluate(PASTE,a))
    clear();g.keyboard.insert_text('Before after');g.evaluate("document.querySelector('#zt').setSelectionRange(7,7)");g.evaluate(PASTE,['zt','<b>big</b> ','big ',None]);ck('in the middle of a line',val()=='Before **big**after' or val()=='Before **big** after',val())
    clear();g.keyboard.insert_text('Before after');g.evaluate("document.querySelector('#zt').setSelectionRange(7,7)");g.evaluate(PASTE,['zt','<ul><li>a</li><li>b</li></ul>','a b',None]);ck('a list gets its own lines',val()=='Before \n- a\n- b\nafter',val())
    clear();g.keyboard.insert_text('- ');g.evaluate(PASTE,['zt','<ul><li>a</li><li>b</li></ul>','a b',None]);ck('no double bullet',val()=='- a\n- b',val())
    g.keyboard.press('Control+z');ck('undo',val()=='- ',val())
    clear();g.evaluate(PASTE,['zt',GD,'Trip\nplain',None]);g.click('#toast button');ck('Plain text',val()=='Trip\nplain',val())
    clear();g.keyboard.insert_text('```\nx');g.wait_for_timeout(100);ck('inside code',not g.evaluate(PASTE,['zt','<b>y</b>','y',None]))
    clear();T='\n\n'.join([C[0][2],C[2][2],C[4][2],C[5][2]]);g.keyboard.insert_text(T);g.wait_for_timeout(700)
    g.evaluate("document.querySelector('#zen [data-z=done]').click()");g.wait_for_timeout(600);g.click('#v >> text=Trip');g.wait_for_timeout(600)
    x=g.evaluate("()=>{const e=document.querySelector('#ep'),q=s=>e.querySelectorAll(s).length;return {h:q('h3,h4'),li:q('li'),in1:q('.in1'),start:e.querySelector('ol')&&e.querySelector('ol').start,rows:q('tr'),pre:e.querySelector('pre')&&e.querySelector('pre').textContent,a:e.querySelector('a')&&e.querySelector('a').href,over:document.documentElement.scrollWidth>innerWidth}}")
    ck('the open note shows it all',x['h']==2 and x['li']==6 and x['in1']==2 and x['start']==3 and x['rows']==2 and x['pre']=='a = 1\n  b = 2' and x['a']=='https://example.com/a' and not x['over'],x)
    g.screenshot(path=f'paste{w}.png');c.close()
print(er,'FAILS',bad)
