import assert from 'node:assert/strict';
import test from 'node:test';
import {chromium} from 'playwright';
const url = new URL('../dist/Persian-Bidi-Bench.html', import.meta.url).href;
await test('standalone file: same DOM text, different punctuation placement', async (t) => {
  const browser = await chromium.launch(process.env.CHROMIUM_EXECUTABLE ? {executablePath:process.env.CHROMIUM_EXECUTABLE} : {});
  console.log('Chromium '+browser.version());
  try {
    const page = await browser.newPage({viewport:{width:1024,height:900},offline:true});
    const net = [], errors = [];
    page.on('request', r=>{if (/^https?:/.test(r.url())) net.push(r.url())});
    page.on('pageerror', e=>errors.push(String(e)));
    const run = page.getByRole('button',{name:'اجرای آزمون مرورگر'});
    await page.goto(url);
    await run.focus();
    await page.keyboard.press('Enter');
    await page.getByRole('status').getByText('۳ متن یکسان؛ ۳ اختلاف دیداری ثبت شد.').waitFor();
    for (const id of ['tracking','ticket','version']) {
      await t.test(id+' both modes, DOM and browser geometry', async()=>{
        const card=page.locator('#'+id);
        const plain=card.locator('[data-mode=plain]');
        const fixed=card.locator('[data-mode=isolated]');
        assert.equal(await plain.textContent(),await fixed.textContent());
        const markPosition = (el) => {
          const content = el.textContent;
          const token = content.match(/[A-Za-z][A-Za-z0-9.\-]*[!?:]/);
          if (!token) throw new Error('No token');
          const start = token.index + token[0].length - 2;
          const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
          const ends=[];
          let node, p=0;
          while((node=w.nextNode())){
            const length=node.textContent.length;
            for(let index=0;index<2;index++){
              const offset=start+index-p;
              if(offset<0||offset>=length) continue;
              const range=document.createRange();
              range.setStart(node,offset);range.setEnd(node,offset+1);
              const rect=range.getBoundingClientRect();
              ends[index]={x:rect.x+rect.width/2,y:rect.y+rect.height/2};
            }
            p+=length;
          }
          return ends;
        };
        let [last, mark] = await plain.evaluate(markPosition);
        assert.equal(last.y,mark.y); assert.ok(mark.x<last.x, JSON.stringify({last,mark}));
        [last,mark]=await fixed.evaluate(markPosition);
        assert.equal(last.y,mark.y); assert.ok(mark.x>last.x,JSON.stringify({last,mark}));
        await card.getByText('علامت جابه‌جاست',{exact:true}).waitFor();
        await card.getByText('درست',{exact:true}).waitFor();
      });
    }
    await t.test('removing isolation makes the corrected panel fail', async()=>{
      await page.locator('#tracking bdi').evaluate(el=>el.replaceWith(document.createTextNode(el.textContent)));
      await run.click();
      await page.locator('#tracking .fixed').getByText('ناموفق',{exact:true}).waitFor();
      await page.getByRole('status').getByText('۳ متن یکسان؛ ۲ اختلاف دیداری ثبت شد.').waitFor();
    });
    await t.test('320px width and zero outbound requests or page errors', async()=>{
      await page.setViewportSize({width:320,height:780});
      await page.reload();
      await run.click();
      await page.getByRole('status').getByText('۳ متن یکسان؛ ۳ اختلاف دیداری ثبت شد.').waitFor();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
      assert.deepEqual(net,[]);
      assert.deepEqual(errors,[]);
    });
  } finally { await browser.close(); }
});
