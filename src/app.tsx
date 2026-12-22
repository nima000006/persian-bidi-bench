import {useState} from 'react';
import {createRoot} from 'react-dom/client';

const samples = [
  {id:'tracking', label:'رهگیری مرسوله', before:'کد رهگیری ', token:'PKG-2048', mark:'!', after:' برای این مرسوله ثبت شد.'},
  {id:'ticket', label:'تیکت پشتیبانی', before:'تیکت ', token:'SUP-719', mark:':', after:' پاسخ جدید دریافت کرد.'},
  {id:'version', label:'گزارش نسخه', before:'نسخهٔ ', token:'v2.14.6', mark:'?', after:' دوباره بررسی شود.'}
] as const;
type Sample = (typeof samples)[number];

export function measure(element: HTMLElement, sample: Sample) {
  const x = (offset: number) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const length = node.textContent?.length ?? 0;
      if (offset >= length) { offset -= length; continue; }
      const range = document.createRange();
      range.setStart(node, offset);
      range.setEnd(node, offset + 1);
      const rect = range.getBoundingClientRect();
      return {x:rect.x + rect.width / 2, y:rect.y + rect.height / 2};
    }
    throw new Error('Text offset is out of range.');
  };
  const last = x(sample.before.length + sample.token.length - 1);
  const mark = x(sample.before.length + sample.token.length);
  return {last, mark, ok: Math.abs(mark.y - last.y) < 1 && mark.x > last.x};
}

function Example({sample, isolated}: {sample: Sample; isolated: boolean}) {
  const token = sample.token + sample.mark;
  return <p className="sentence" dir="rtl" data-mode={isolated ? 'isolated' : 'plain'}>{sample.before}{isolated ? <bdi dir="ltr">{token}</bdi> : token}{sample.after}</p>;
}

function App(){
  const [results,setResults] = useState<Record<string,{plain:boolean;isolated:boolean;same:boolean}>>();
  const run = () => {
    setResults(Object.fromEntries(samples.map(s=>{
      const section = document.getElementById(s.id)!;
      const plain = section.querySelector<HTMLElement>('[data-mode=plain]')!;
      const isolated = section.querySelector<HTMLElement>('[data-mode=isolated]')!;
      return [s.id,{plain:measure(plain,s).ok,isolated:measure(isolated,s).ok,same:plain.textContent===isolated.textContent}];
    })));
  };
  return <main>
    <header className="hero">
      <div className="top"><span className="brand" dir="ltr">BIDI BENCH <i>01</i></span><span className="badge">دموی آفلاین</span></div>
      <h1>متن یکیه.<br/><em>ترتیبش نه.</em></h1>
      <p>در جملهٔ فارسی، یک علامت ممکنه از کد لاتین جدا دیده بشه؛ حتی وقتی متن در DOM درست باشه. سه نمونه رو با و بدون جداسازی جهت مقایسه کن.</p>
      <button onClick={run}>اجرای آزمون مرورگر</button>
      <div role="status">{results && <span>{Object.values(results).filter(r=>r.same).length.toLocaleString('fa-IR')} متن یکسان؛ {Object.values(results).filter(r=>r.isolated && !r.plain).length.toLocaleString('fa-IR')} اختلاف دیداری ثبت شد.</span>}</div>
    </header>
    <div className="section-title"><h2>سه نمونهٔ ساختگی</h2><span dir="ltr">FA / RTL</span></div>
    {samples.map((sample,index)=><section key={sample.id} id={sample.id} className="card" aria-labelledby={'title-'+sample.id}>
      <h3 id={'title-'+sample.id}><span>{(index+1).toLocaleString('fa-IR',{minimumIntegerDigits:2})}</span>{sample.label}</h3>
      <div className="grid">
        <div className="pane"><div className="label">بدون جداسازی {results && <strong className={results[sample.id].plain?'good':'warn'}>{results[sample.id].plain?'درست':'علامت جابه‌جاست'}</strong>}</div><Example sample={sample} isolated={false}/></div>
        <div className="pane fixed"><div className="label">با <code dir="ltr">&lt;bdi&gt;</code> {results && <strong className={results[sample.id].isolated?'good':'warn'}>{results[sample.id].isolated?'درست':'ناموفق'}</strong>}</div><Example sample={sample} isolated={true}/></div>
      </div>
    </section>)}
    <aside><h2>آزمون چی رو می‌سنجه؟</h2><p>مختصات علامت و آخرین نویسهٔ کد، روی همان خط. چون این علامت به خود کد تعلق داره، باید سمت راستش باشه. یکسان بودن متن DOM جداگانه بررسی می‌شه. برای عبارتی که جهتش معلوم نیست، رفتار پیش‌فرض <code dir="ltr">&lt;bdi&gt;</code> رو جدا آزمایش کن؛ در این سه نمونه خود کدها از پیش لاتین‌اند.</p></aside>
    <footer>نمونه‌ها ساختگی‌اند · بدون API یا ارسال اطلاعات · آزمون جای بازبینی انسانی را نمی‌گیرد</footer>
  </main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
