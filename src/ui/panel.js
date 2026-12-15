// Sağ panel: ders sekmeleri, "Kendin dene" betiği ve Görev Konsolu; ayrıca ana sayfa / parçalar / ayarlar görünümleri.
import { icon } from './icons.js';
import { rich, esc } from './rich.js';
import { PART_BY_ID, PARTS } from '../data/parts.js';
import { settings, setSetting, progress } from '../state.js';

const TABS = [
  ['overview', 'GENEL BAKIŞ'],
  ['parts', 'PARÇALAR'],
  ['how', 'NASIL ÇALIŞIR'],
  ['specs', 'ÖZELLİKLER'],
];

export class Panel {
  constructor(el, app) {
    this.el = el;
    this.app = app;
    this.tab = 'overview';
    this.lesson = null;
  }

  clear() {
    this.el.innerHTML = '';
    this.lesson = null;
    this.consoleEl = null;
  }

  // ================= DERS =================
  showLesson(lesson, total) {
    this.clear();
    this.lesson = lesson;
    if (this.lastLesson !== lesson.id) this.tab = 'overview';
    this.lastLesson = lesson.id;

    const info = document.createElement('section');
    info.className = 'card grow frame';
    info.innerHTML = `<div class="tabs" role="tablist">${TABS.map(
      ([k, t]) => `<button class="tab ${k === this.tab ? 'active' : ''}" data-tab="${k}" role="tab">${t}</button>`,
    ).join('')}</div><div class="card-body" data-body></div>`;
    this.el.append(info);
    this.infoBody = info.querySelector('[data-body]');
    info.querySelectorAll('[data-tab]').forEach((b) =>
      b.addEventListener('click', () => {
        this.tab = b.dataset.tab;
        info.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('active', x === b));
        this.renderTab(lesson, total);
      }),
    );
    this.renderTab(lesson, total);

    if (lesson.code) this.el.append(this.tryCard(lesson));
  }

  renderTab(lesson, total) {
    const t = lesson.tabs[this.tab];
    const b = this.infoBody;
    b.scrollTop = 0;
    if (!t) {
      b.innerHTML = '<p class="p-text">Bu sekme hazırlanıyor.</p>';
      return;
    }
    const more = t.more ? `<details class="more"><summary>DAHA FAZLA</summary><div class="more-body">${rich(t.more)}</div></details>` : '';
    if (this.tab === 'overview') {
      b.innerHTML = `
        <div class="p-kicker">DERS ${lesson.no} / ${total}${progress.has(lesson.id) ? ' · TAMAMLANDI ✓' : ''}</div>
        <h2 class="p-title"><span class="grow">${esc(t.title)}</span></h2>
        <p class="p-text">${rich(t.text)}</p>
        <ul class="bullets">${(t.bullets || []).map(([ic, tx]) => `<li><span class="b-icon">${icon(ic)}</span><span>${rich(tx)}</span></li>`).join('')}</ul>
        ${more}`;
    } else if (this.tab === 'parts') {
      b.innerHTML = `
        ${t.intro ? `<p class="p-text">${rich(t.intro)}</p>` : ''}
        <table class="t"><thead><tr><th>${t.head?.[0] || 'PARÇA'}</th><th>${t.head?.[1] || 'NEREDE'}</th><th>${t.head?.[2] || 'NE YAPAR'}</th></tr></thead>
        <tbody>${t.rows
          .map((r) => {
            const p = PART_BY_ID[r[0]];
            return `<tr ${p ? `data-part="${p.id}"` : ''}><td>${p ? p.name : rich(r[0])}</td><td>${rich(r[1])}</td><td>${rich(r[2])}</td></tr>`;
          })
          .join('')}</tbody></table>${more}`;
      b.querySelectorAll('tr[data-part]').forEach((tr) => tr.addEventListener('click', () => this.app.selectPart(tr.dataset.part)));
    } else if (this.tab === 'how') {
      b.innerHTML = `
        ${t.intro ? `<p class="p-text">${rich(t.intro)}</p>` : ''}
        <ol class="steps">${t.steps.map((s, i) => `<li class="${i === t.steps.length - 1 ? 'try' : ''}"><span>${rich(s)}</span></li>`).join('')}</ol>
        ${more}`;
    } else if (this.tab === 'specs') {
      b.innerHTML = `
        <table class="t"><tbody>${t.rows.map(([k, v]) => `<tr><td>${rich(k)}</td><td class="num">${rich(v)}</td></tr>`).join('')}</tbody></table>
        ${t.note ? `<p class="p-text" style="margin-top:10px">${rich(t.note)}</p>` : ''}
        ${t.sources ? `<div class="src">Kaynak: ${t.sources.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(' · ')}</div>` : ''}
        ${more}`;
    }
  }

  // ---------- Kendin dene ----------
  tryCard(lesson) {
    const card = document.createElement('section');
    card.className = 'card shrink frame';
    card.innerHTML = `
      <div class="card-head">
        <span class="grow">KENDİN DENE</span>
        <button class="icon-btn" data-tech title="Konsolda teknik satırları göster/gizle" aria-label="Teknik satırlar">${icon('chip')}</button>
        <button class="icon-btn" data-copy title="Betiği kopyala" aria-label="Kopyala">${icon('copy')}</button>
        <button class="icon-btn run" data-run title="Çalıştır" aria-label="Çalıştır">${icon('run')}</button>
      </div>
      <div class="code" data-code></div>
      <div data-banner></div>
      <div class="console" data-console>
        <div class="console-bar" data-cbar>
          <span class="dot" data-dot></span>
          <span>GÖREV KONSOLU</span>
          <span class="c-state" data-cstate>DURDU</span>
          <span class="grow"></span>
          <span class="chev">${icon('chevU')}</span>
        </div>
        <div class="console-log ${settings.tech ? '' : 'tech-off'}" data-log><div class="empty">▶ Çalıştır’a bas; teleskobun ne yaptığını burada adım adım göreceksin.</div></div>
      </div>`;
    const codeEl = card.querySelector('[data-code]');
    codeEl.innerHTML = renderCode(lesson);
    bindParams(codeEl, lesson, (k, v) => this.app.paramChanged(lesson, k, v));

    this.runBtn = card.querySelector('[data-run]');
    this.runBtn.addEventListener('click', () => (this.running ? this.app.stopLesson() : this.app.runLesson(lesson)));
    card.querySelector('[data-copy]').addEventListener('click', () => {
      const txt = codeText(lesson);
      navigator.clipboard?.writeText(txt).then(
        () => this.app.toast('BETİK KOPYALANDI'),
        () => this.app.toast('KOPYALANAMADI'),
      );
    });
    const techBtn = card.querySelector('[data-tech]');
    techBtn.classList.toggle('on', settings.tech);
    techBtn.addEventListener('click', () => {
      setSetting('tech', !settings.tech);
      techBtn.classList.toggle('on', settings.tech);
      this.logEl.classList.toggle('tech-off', !settings.tech);
    });

    this.consoleEl = card.querySelector('[data-console]');
    this.logEl = card.querySelector('[data-log]');
    this.dotEl = card.querySelector('[data-dot]');
    this.stateEl = card.querySelector('[data-cstate]');
    this.bannerEl = card.querySelector('[data-banner]');
    this.codeEl = codeEl;
    card.querySelector('[data-cbar]').addEventListener('click', () => this.consoleEl.classList.toggle('open'));
    if (progress.has(lesson.id)) this.showDone(lesson, true);
    return card;
  }

  // Konsol API'si (runtime kullanır)
  get consoleUI() {
    const self = this;
    return {
      clear() {
        if (self.logEl) self.logEl.innerHTML = '';
      },
      add({ t, code, tr, kind }) {
        if (!self.logEl) return;
        const d = document.createElement('div');
        d.className = `cl ${kind}`;
        d.innerHTML = `<span class="cl-t">[${esc(t)}]</span>${code ? `<span class="cl-c">${esc(code)}</span>` : ''}${tr ? `<span class="cl-tr">${rich(tr)}</span>` : ''}`;
        self.logEl.append(d);
        self.logEl.scrollTop = self.logEl.scrollHeight;
        self.app.blip?.(kind);
      },
    };
  }
  get codeUI() {
    const self = this;
    return {
      highlight(n) {
        self.codeEl?.querySelectorAll('.ln').forEach((l, i) => l.classList.toggle('active', i + 1 === n));
      },
    };
  }
  setRunState(state) {
    // idle | run | ok | stop | err
    this.running = state === 'run';
    if (!this.runBtn) return;
    this.runBtn.classList.toggle('stop', this.running);
    this.runBtn.innerHTML = icon(this.running ? 'stop' : 'run');
    this.runBtn.title = this.running ? 'Durdur' : 'Çalıştır';
    this.dotEl.className = `dot ${state === 'run' ? 'run' : state === 'ok' ? 'ok' : state === 'err' ? 'err' : ''}`;
    this.stateEl.textContent = { idle: 'DURDU', run: 'ÇALIŞIYOR', ok: 'TAMAMLANDI', stop: 'DURDURULDU', err: 'HATA' }[state];
    if (state === 'run') this.consoleEl.classList.add('open');
    this.codeEl?.querySelectorAll('select,input').forEach((x) => (x.disabled = this.running));
    if (this.codeEl) this.codeEl.dataset.locked = this.running ? '1' : '0';
    if (state !== 'run') this.codeUI.highlight(0);
  }
  showDone(lesson, quiet = false) {
    if (!this.bannerEl) return;
    const next = this.app.nextLesson(lesson);
    this.bannerEl.innerHTML = `<div class="lesson-done-banner">${icon('check')}<span>${quiet ? 'Bu dersi tamamladın.' : 'Ders tamamlandı!'}</span>${
      next ? `<button data-next>${next.no}. ${esc(next.title.toLocaleUpperCase('tr'))} →</button>` : ''
    }</div>`;
    this.bannerEl.querySelector('[data-next]')?.addEventListener('click', () => this.app.go(next.id));
  }

  // ================= ANA SAYFA =================
  showHome(lessons) {
    this.clear();
    const done = progress.count();
    const nextL = lessons.find((l) => !progress.has(l.id)) || lessons[0];
    const card = document.createElement('section');
    card.className = 'card grow frame';
    card.innerHTML = `<div class="card-body">
      <div class="p-kicker">HOŞ GELDİN</div>
      <h2 class="p-title">JAMES WEBB UZAY TELESKOBU</h2>
      <p class="p-text">${rich('İnsanlığın uzaya gönderdiği en büyük teleskop. 25 Aralık 2021’de fırlatıldı; Dünya’dan 1,5 milyon km uzakta, {{l2|L2}} noktasının çevresinde dolanıyor. Evrenin ilk galaksilerini, yıldız doğumlarını ve başka gezegenlerin atmosferlerini {{kizilotesi|kızılötesi}} ışıkla görüyor.')}</p>
      <ul class="bullets">
        <li><span class="b-icon">${icon('mirror')}</span><span><b>6,5 m</b> altın kaplı ayna, 18 altıgen parça</span></li>
        <li><span class="b-icon">${icon('shield')}</span><span>Tenis kortu büyüklüğünde <b>5 katlı</b> güneş kalkanı</span></li>
        <li><span class="b-icon">${icon('clock')}</span><span><b>13,5 milyar yıl</b> öncesinin ışığını görebiliyor</span></li>
      </ul>
      <div class="row" style="margin:16px 0 6px">
        <button class="btn primary" data-go="${nextL.id}">${icon('run')} ${done ? 'DEVAM ET' : 'BAŞLA'}: ${nextL.no}. ${esc(nextL.title.toLocaleUpperCase('tr'))}</button>
        <button class="btn" data-go="parcalar">${icon('parts')} PARÇALAR</button>
      </div>
      <details class="more" open><summary>NASIL KULLANILIR?</summary><div class="more-body">
        <p>Her ders tek bir fikri anlatır ve bir öncekinin üstüne kurulur. Sağdaki sekmeleri oku, sonra <b>Kendin dene</b> bölümünde altın çerçeveli değerleri değiştirip <b>▶</b>’e bas. Sahne ve Görev Konsolu, teleskobun ne yaptığını adım adım gösterir.</p>
        <p><b>Fare:</b> sürükle → döndür · sağ tık/shift ile sürükle → kaydır · tekerlek → yakınlaş<br><b>Klavye:</b> WASD → kaydır · Q/E → döndür · R → sıfırla</p>
        <p>Noktalı altı çizili terimlerin üstüne gelirsen kısa açıklaması çıkar.</p>
      </div></details>
      <div class="src">Görseller: NASA, ESA, CSA, STScI (CC BY 4.0). Sayılar: NASA Webb ve STScI JWST belgeleri.</div>
    </div>`;
    card.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => this.app.go(b.dataset.go)));
    this.el.append(card);
  }

  // ================= PARÇALAR =================
  showParts(activeId) {
    this.clear();
    const p = PART_BY_ID[activeId];
    const card = document.createElement('section');
    card.className = 'card grow frame';
    card.innerHTML = `<div class="card-head"><span class="grow">PARÇALAR</span><span class="chip">8 GÖRÜNÜRDE</span></div>
      <div class="card-body">
        ${
          p
            ? `<div class="p-kicker">SEÇİLİ PARÇA</div><h2 class="p-title">${esc(p.name)}</h2><p class="p-text">${rich(p.long)}</p>`
            : `<p class="p-text">Bir parçaya tıkla: kamera ona döner, parça parlar ve ayrıntısı burada açılır. Sahnede de doğrudan parçalara tıklayabilirsin.</p>`
        }
        <div class="part-list">${PARTS.map(
          (x, i) => `<button class="part-item ${x.id === activeId ? 'active' : ''}" data-part="${x.id}">
            <span class="pi-icon">${icon(x.icon)}</span>
            <span><span class="pi-title">${x.name.toLocaleUpperCase('tr')}</span><br><span class="pi-text">${x.short}</span></span>
            <span class="pi-no">${String(i + 1).padStart(2, '0')}</span></button>`,
        ).join('')}</div>
      </div>`;
    card.querySelectorAll('[data-part]').forEach((b) => b.addEventListener('click', () => this.app.selectPart(b.dataset.part)));
    this.el.append(card);
  }

  // ================= AYARLAR =================
  showSettings() {
    this.clear();
    const card = document.createElement('section');
    card.className = 'card grow frame';
    const sw = (k, label, hint) => `<div class="ctl"><label class="switch"><span>${label}</span><input type="checkbox" data-set="${k}" ${settings[k] ? 'checked' : ''}></label>${hint ? `<span class="hint">${hint}</span>` : ''}</div>`;
    card.innerHTML = `<div class="card-head"><span class="grow">AYARLAR</span></div>
      <div class="card-body">
        ${sw('labels', 'ETİKETLER', 'Parçaların üstündeki etiketleri göster.')}
        ${sw('autoRotate', 'OTOMATİK DÖNDÜR', 'Bir süre dokunmazsan sahne yavaşça döner.')}
        ${sw('starMotion', 'YILDIZ HAREKETİ', 'Arka plandaki yıldızlar yavaşça kayar.')}
        ${sw('tech', 'TEKNİK KONSOL SATIRLARI', 'Görev Konsolu’nda komut satırlarını da göster.')}
        ${sw('sound', 'KONSOL SESLERİ', 'Konsol satırlarında kısa, sessiz bip sesleri.')}
        <div class="ctl"><label>GÖRÜNTÜ KALİTESİ</label>
          <select class="sel" data-quality>
            <option value="auto" ${settings.quality === 'auto' ? 'selected' : ''}>Otomatik</option>
            <option value="low" ${settings.quality === 'low' ? 'selected' : ''}>Düşük (daha hızlı)</option>
            <option value="high" ${settings.quality === 'high' ? 'selected' : ''}>Yüksek</option>
          </select></div>
        <div class="ctl"><label>İLERLEME</label><span class="hint">${progress.count()} / 11 ders tamamlandı. İlerleme yalnızca bu tarayıcıda saklanır.</span>
          <div class="row"><button class="btn" data-reset>${icon('reset')} İLERLEMEYİ SIFIRLA</button></div></div>
        <div class="src">Webb'i Öğren, Dilum Sanjaya’nın <a href="https://learn-arduino-red.vercel.app/" target="_blank" rel="noopener">Learn Arduino</a> sitesinden esinlenen kişisel bir öğrenme projesidir. NASA, ESA veya STScI ile bağlantısı yoktur.</div>
      </div>`;
    card.querySelectorAll('[data-set]').forEach((i) => i.addEventListener('change', () => setSetting(i.dataset.set, i.checked)));
    card.querySelector('[data-quality]').addEventListener('change', (e) => setSetting('quality', e.target.value));
    card.querySelector('[data-reset]').addEventListener('click', () => {
      if (confirm('Tüm ilerleme silinsin mi?')) {
        progress.reset();
        this.showSettings();
      }
    });
    this.el.append(card);
  }

  // ================= ÖZEL (Simülatör) =================
  showCustom(html, bind) {
    this.clear();
    const card = document.createElement('section');
    card.className = 'card grow frame';
    card.innerHTML = html;
    this.el.append(card);
    bind?.(card);
    return card;
  }
}

// ---------- Kod gösterimi ----------
const KW = /\b(const|let|for|if|else|await|return|true|false|of|new)\b/;
function highlight(src) {
  // basit sözdizimi renklendirme
  let out = '';
  let rest = src;
  const re = /(\/\/.*$)|("[^"]*")|(\b\d+(?:[.,]\d+)?\b)|(\b[A-Za-z_][\w.]*(?=\())|(\b(?:const|let|for|if|else|await|return|true|false|of|new)\b)/m;
  while (rest.length) {
    const m = re.exec(rest);
    if (!m) {
      out += esc(rest);
      break;
    }
    out += esc(rest.slice(0, m.index));
    const [tok] = m;
    const cls = m[1] ? 'tk-c' : m[2] ? 'tk-s' : m[3] ? 'tk-n' : m[4] ? 'tk-f' : KW.test(tok) ? 'tk-k' : 'tk-p';
    out += `<span class="${cls}">${esc(tok)}</span>`;
    rest = rest.slice(m.index + tok.length);
  }
  return out;
}

function paramHTML(key, p) {
  if (p.type === 'select') {
    return `<span class="param"><select data-p="${key}" aria-label="${esc(p.label || key)}">${p.options
      .map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(p.value) ? 'selected' : ''}>${esc(l ?? v)}</option>`)
      .join('')}</select></span>`;
  }
  if (p.type === 'range') {
    return `<span class="param"><input type="range" data-p="${key}" min="${p.min}" max="${p.max}" step="${p.step || 1}" value="${p.value}" aria-label="${esc(p.label || key)}"><output>${esc(p.fmt ? p.fmt(p.value) : p.value)}</output></span>`;
  }
  if (p.type === 'toggle') {
    return `<span class="param toggle ${p.value ? '' : 'off'}" data-p="${key}" role="switch" aria-checked="${p.value}" tabindex="0">${esc(p.value ? p.on : p.off)}</span>`;
  }
  return '';
}

export function renderCode(lesson) {
  return lesson.code
    .map((line) => {
      const segs = Array.isArray(line) ? line : [line];
      const html = segs.map((s) => (typeof s === 'string' ? highlight(s) : paramHTML(s.p, lesson.params[s.p]))).join('');
      return `<div class="ln">${html || ' '}</div>`;
    })
    .join('');
}

function codeText(lesson) {
  return lesson.code
    .map((line) =>
      (Array.isArray(line) ? line : [line])
        .map((s) => {
          if (typeof s === 'string') return s;
          const p = lesson.params[s.p];
          if (p.type === 'toggle') return p.value ? p.on : p.off;
          if (p.type === 'select') return p.options.find(([v]) => String(v) === String(p.value))?.[1] ?? p.value;
          return p.fmt ? p.fmt(p.value) : p.value;
        })
        .join(''),
    )
    .join('\n');
}

function bindParams(root, lesson, onChange) {
  root.querySelectorAll('[data-p]').forEach((el) => {
    const key = el.dataset.p;
    const p = lesson.params[key];
    if (p.type === 'select') {
      el.addEventListener('change', () => {
        const opt = p.options.find(([v]) => String(v) === el.value);
        p.value = typeof opt[0] === 'number' ? Number(el.value) : el.value;
        onChange(key, p.value);
      });
    } else if (p.type === 'range') {
      const out = el.parentElement.querySelector('output');
      el.addEventListener('input', () => {
        p.value = Number(el.value);
        out.textContent = p.fmt ? p.fmt(p.value) : p.value;
        onChange(key, p.value);
      });
    } else if (p.type === 'toggle') {
      const flip = () => {
        if (root.dataset.locked === '1') return;
        p.value = !p.value;
        el.classList.toggle('off', !p.value);
        el.textContent = p.value ? p.on : p.off;
        el.setAttribute('aria-checked', p.value);
        onChange(key, p.value);
      };
      el.addEventListener('click', flip);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          flip();
        }
      });
    }
  });
}
