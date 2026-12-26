// Ambivalenton – Bewegung für die Website.
// Bewegt werden nur transform und opacity. Bei „Bewegung reduzieren“ bleibt alles still und sichtbar.

// Releases von GitHub, je Adresse nur einmal pro Seitenaufruf abgefragt. Ohne Antwort bleibt alles beim
// eingebauten Stand, die Seite funktioniert auch ohne Netz zu GitHub.
const githubRelease = (() => {
  const asked = new Map();
  return (path) => {
    if (!asked.has(path)) {
      asked.set(path, fetch(`https://api.github.com/repos/Ambivalenton/${path}`, { headers: { Accept: 'application/vnd.github+json' } })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))));
    }
    return asked.get(path);
  };
})();
// Versionsnummer einer App: das letzte reguläre Release, sonst (Öpen-V) die Vorschau.
const appVersion = (repo) => githubRelease(`${repo}/releases/latest`)
  .catch(() => githubRelease(`${repo}/releases/tags/vorschau`))
  .then((release) => ((release.tag_name + ' ' + (release.name || '')).match(/\d+(?:\.\d+)+/) || [])[0] || Promise.reject(new Error('ohne Version')));
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const still = () => reduce.matches;
  const number = (value) => value.toLocaleString('de-DE');

  // Alte Links zur Galerie und zum Download führen auf die passende App-Unterseite.
  if (document.body.dataset.page === 'home' && ['#einblicke', '#installation', '#install-titel'].includes(location.hash)) {
    location.replace('/allgorithmus/' + location.hash);
    return;
  }

  // ---------- Auftritte: Masken für Zeilen, sanftes Aufsteigen für Blöcke ----------
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    [...group.children].forEach((child, i) => child.style.setProperty('--i', i));
  });
  document.querySelectorAll('.lines').forEach((heading) => {
    heading.querySelectorAll('.line > span').forEach((span, i) => span.style.setProperty('--i', i));
  });
  const onReveal = new Map();
  const revealer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      onReveal.get(entry.target)?.();
      revealer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.06 });
  document.querySelectorAll('.reveal, .lines, .flap, .curve-box').forEach((el) => revealer.observe(el));

  // ---------- Lichtstimmung des Himmels je Abschnitt ----------
  const moods = [...document.querySelectorAll('.mood')];
  const moodWatch = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const name = entry.target.dataset.mood;
      moods.forEach((mood) => mood.classList.toggle('on', mood.dataset.name === name));
    }
  }, { rootMargin: '-48% 0px -48% 0px' });
  document.querySelectorAll('[data-mood]').forEach((section) => moodWatch.observe(section));

  // ---------- Scrollschleife: Himmel, Tiefenebenen, Laufzeilen, Rakete ----------
  const skyLayers = [...document.querySelectorAll('[data-sky]')].map((el) => ({
    el, speed: Number(el.dataset.sky), loop: Number(el.dataset.loop) || 0
  }));
  const depthLayers = [...document.querySelectorAll('[data-depth]')].map((el) => ({ el, amount: Number(el.dataset.depth), top: 0, height: 0 }));
  // Bahnhofsleisten auf der Öpen-V-Seite: bei jedem Laden andere, möglichst ausgefallene Bahnhofsnamen aus ganz Deutschland.
  const stationRows = document.querySelectorAll('[data-stations]');
  if (stationRows.length) {
    const stations = ["Elend", "Sorge", "Drei Annen Hohne", "Steinerne Renne", "Eisfelder Talmühle", "Sternhaus Ramberg", "Mägdesprung", "Netzkater", "Alexisbad", "Silberhütte", "Tiefenbachmühle", "Ilfeld Neanderklinik", "Benneckenstein", "Schierke", "Brocken", "Himmelpforten", "Himmelreich", "Aha", "Höllsteig", "Posthalde", "Seebrugg", "Altglashütten-Falkau", "Feldberg-Bärental", "Gutach Freilichtmuseum", "Niederwasser", "Sommerau", "Nußbach", "Triberg", "Hornberg", "Raumünzach", "Huzenbach", "Schönmünzach", "Frauenalb", "Marxzell", "Teinach", "Hirsau", "Beuron", "Thiergarten", "Hausen im Tal", "Hegne", "Markelfingen", "Überlingen Therme", "Ringsheim/Europa-Park", "Orschweier", "Fichtenberg", "Fornsbach", "Geradstetten", "Plüderhausen", "Schelklingen", "Goldshöfe", "Storzingen", "Edle Krone", "Muldenhütten", "Spechtritz", "Kipsdorf", "Hammerunterwiesenthal", "Vierenstraße", "Kurort Oberwiesenthal", "Kurort Oybin", "Kurort Jonsdorf", "Kurort Rathen", "Schmilka-Hirschmühle", "Obervogelgesang", "Goßdorf-Kohlmühle", "Weißes Roß", "Friedewald Bad", "Moritzburg", "Wolkenstein", "Bärenstein", "Antonsthal", "Johanngeorgenstadt", "Cranzahl", "Olbernhau-Grünthal", "Herrnhut", "Uhyst", "Spreewitz", "Schleife", "Lohsa", "Straßgräbchen-Bernsdorf", "Leipzig Völkerschlachtdenkmal", "Leipzig-Thekla", "Großdeuben", "Gaschwitz", "Narsdorf", "Beucha", "Röderau", "Obstfelderschmiede", "Lichtenhain an der Bergbahn", "Ernstthal am Rennsteig", "Rennsteig", "Katzhütte", "Mellenbach-Glasbach", "Sitzendorf-Unterweißbach", "Paulinzella", "Hockeroda", "Unterlemnitz", "Jena Paradies", "Rothenstein (Saale)", "Orlamünde", "Großheringen", "Oßmannstedt", "Wasserthaleben", "Wolkramshausen", "Schnepfenthal", "Reinhardsbrunn-Friedrichroda", "Grimmenthal", "Rentwertshausen", "Lauscha", "Wernigerode Westerntor", "Heudeber-Danstedt", "Klostermansfeld", "Leuna Werke Süd", "Muldenstein", "Holzweißig", "Petersroda", "Vockerode", "Wörlitz", "Gnadau", "Schönebeck-Bad Salzelmen", "Angern-Rogätz", "Demker", "Hohenwulsch", "Brunau-Packebusch", "Güsen", "Hadmersleben", "Brand Tropical Islands", "Fangschleuse", "Hangelsberg", "Pillgram", "Wiesenau", "Werbig", "Chorin", "Passow", "Casekow", "Tantow", "Golm", "Priort", "Götz", "Baitz", "Medewitz", "Thyrow", "Genshagener Heide", "Röntgental", "Birkenstein", "Wünsdorf-Waldstadt", "Uckro", "Annahütte", "Raddusch", "Halbe", "Dannenwalde", "Jatznick", "Ducherow", "Züssow", "Velgast", "Gelbensande", "Mönchhagen", "Rövershagen", "Plüschow", "Ventschow", "Hornstorf", "Pritzier", "Strohkirchen", "Kavelstorf", "Lalendorf", "Teschenhagen", "Samtens", "Altefähr", "Lietzow", "Prora Ost", "Lauterbach Mole", "Garftitz", "Posewald", "Seelvitz", "Jagdschloss", "Heiligendamm", "Trassenheide", "Koserow", "Ückeritz", "Bansin Seebad", "Ahlbeck Grenze", "Onkel Toms Hütte", "Krumme Lanke", "Wuhletal", "Pichelsberg", "Wilhelmshagen", "Betriebsbahnhof Schöneweide", "Paracelsus-Bad", "Schlachtensee", "Plänterwald", "Mümmelmannsberg", "Hammer Kirche", "Rauhes Haus", "Ochsenzoll", "Kiekut", "Hasselbrook", "Schlump", "Klein Borstel", "Hoheneichen", "Krupunder", "Klanxbüll", "Morsum", "Keitum", "Deezbüll", "Dagebüll Mole", "Sörup", "Husby", "Jübek", "Owschlag", "Kremperheide", "Wesselburen", "Hemmingstedt", "Pönitz", "Gleschendorf", "Haffkrug", "Probsteierhagen", "Schönberger Strand", "Wohltorf", "Friedrichsruh", "Travemünde Skandinavienkai", "Norddeich Mole", "Emden Außenhafen", "Uthwerdum", "Augustfehn", "Hoykenkamp", "Bookholzberg", "Huntlosen", "Hesepe", "Ellwürden", "Stubben", "Lunestedt", "Hammah", "Wingst", "Dorum", "Bienenbüttel", "Radbruch", "Sprötze", "Sagehorn", "Etelsen", "Eystrup", "Linsburg", "Poggenhagen", "Kirchhorsten", "Leese-Stolzenau", "Völksen/Eldagsen", "Holtensen/Linderte", "Drentwede", "Natrup-Hagen", "Achmer", "Velpe", "Kattenvenne", "Benninghausen", "Schloß Neuhaus", "Brilon Wald", "Usseln", "Siedlinghausen", "Feudingen", "Grevenbrück", "Dieringhausen", "Hoffnungsthal", "Schladern", "Herchen", "Spich", "Witterschlick", "Kottenforst", "Urft", "Satzvey", "Derkum", "Buir", "Boisheim", "Breyell", "Nieukerk", "Haldern", "Mehrhoog", "Sythen", "Lavesum", "Rinkerode", "Reckenfeld", "Wuppertal Zoologischer Garten", "Essen-Zollverein Nord", "Köln-Blumenberg", "Rolandseck", "Löf", "Hatzenport", "Moselkern", "Klotten", "Pünderich", "Wengerohr", "Bengel", "Ehrang", "Igel", "Kanzem", "Taben", "Serrig", "Türkismühle", "Au (Sieg)", "Etzbach", "Scheuerfeld", "Siershahn", "Walporzheim", "Mayschoß", "Rech", "Erpel", "Leubsdorf", "Kestert", "Osterspai", "Kaub", "Lorchhausen", "Assmannshausen", "Obernhof (Lahn)", "Laurenburg", "Balduinstein", "Mainz Römisches Theater", "Zeppelinheim", "Eddersheim", "Bremthal", "Niederselters", "Wixhausen", "Messel", "Hetzbach", "Schöllenbach", "Mümling-Grumbach", "Haitz-Höchst", "Wirtheim", "Glauburg-Stockheim", "Sarnau", "Zimmersrode", "Grifte", "Guntershausen", "Hedemünden", "Lispenhausen", "Bruchenbrücken", "Okarben", "Höllriegelskreuth", "Wächterhof", "Dürrnhaar", "Peiß", "Kreuzstraße", "Eglharting", "St. Koloman", "Pulling", "Marzling", "Gündlkofen", "Hergatz", "Enzisweiler", "Lengenwang", "Weizern-Hopferau", "Klais", "Eibsee", "Zugspitzplatt", "Kreuzeck/Alpspitzbahn", "Huglfing", "Geitau", "Fischhausen-Neuhaus", "Schaftlach", "Hammerau", "Übersee", "Heufeld", "Flintsbach", "Tüßling", "Marktl", "Ludwigsthal", "Gotteszell", "Lam", "Irrenlohe", "Pechbrunn", "Röslau", "Untersteinach", "Rupprechtstegen", "Ottensoos", "Mimberg", "Ochenbruck", "Siegelsdorf", "Puschendorf", "Dombühl", "Triesdorf", "Muhr am See", "Cronheim", "Solnhofen", "Dollnstein", "Langenprozelten", "Partenstein", "Heigenbrücken", "Laufach", "Oerlenbach"];
    for (let i = stations.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [stations[i], stations[j]] = [stations[j], stations[i]];
    }
    let next = 0;
    stationRows.forEach((row) => {
      const count = Number(row.dataset.stations) || 9;
      const picked = stations.slice(next, next + count);
      next += count;
      row.replaceChildren(...picked.map((name, i) => {
        const el = document.createElement(i % 3 === 1 ? 'b' : 'span');
        el.textContent = name;
        return el;
      }));
    });
  }

  // ---------- Öpen-V: Texte aus der Übersicht der App (Fakten, Bahnsprüche, Gedanken, Haikus) ----------
  document.querySelectorAll('[data-facts]').forEach((stage) => {
    const card = stage.querySelector('.fact-card');
    const kindEl = card.querySelector('.fact-kind');
    const countEl = card.querySelector('.fact-count');
    const quote = card.querySelector('.fact-text');
    const source = card.querySelector('.fact-source');
    const controls = stage.querySelector('.fact-controls');
    const nextBtn = stage.querySelector('.fact-next');
    const langBtn = stage.querySelector('.fact-lang');
    const filters = [...stage.querySelectorAll('[data-filter]')];
    const names = { de: { f: 'Fakt', s: 'Bahnspruch', t: 'Gedanke', h: 'Haiku' }, en: { f: 'Fact', s: 'Rail quip', t: 'Thought', h: 'Haiku' } };
    let texts = [], order = [], pos = -1, lang = 'de', filter = '', timer = 0, visible = false, held = false, busy = false;
    const shuffle = (list) => {
      for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
      return list;
    };
    // Wie in der App: Zehnergruppen aus sieben Fakten, zwei Bahnsprüchen und einem Gedanken oder Haiku.
    const deal = () => {
      const pick = (kinds) => shuffle(texts.map((t, i) => i).filter((i) => kinds.includes(texts[i][0])));
      if (filter) { order = pick(filter); return; }
      const f = pick('f'), s = pick('s'), l = pick('th');
      order = [];
      while (f.length || s.length || l.length) {
        order.push(...shuffle([...f.splice(0, 7), ...s.splice(0, 2), ...l.splice(0, 1)]));
      }
    };
    const host = (url) => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; } };
    const paint = () => {
      const [kind, de, en, url] = texts[order[pos]];
      card.dataset.kind = kind;
      kindEl.textContent = names[lang][kind];
      quote.lang = lang;
      quote.firstElementChild.textContent = lang === 'de' ? de : en;
      const site = host(url);
      source.hidden = !site;
      if (site) { source.href = url; source.textContent = (lang === 'de' ? 'Quelle: ' : 'Source: ') + site; }
      countEl.hidden = false;
      countEl.textContent = `${number(pos + 1)} / ${number(order.length)}`;
    };
    const show = (step = 1) => {
      if (!texts.length || busy) return;
      pos = (pos + step + order.length) % order.length;
      if (pos === 0 && step > 0 && order.length) deal();
      if (still()) { paint(); return; }
      busy = true;
      card.classList.add('leaving');
      setTimeout(() => {
        paint();
        card.classList.remove('leaving');
        card.classList.add('entering');
        requestAnimationFrame(() => requestAnimationFrame(() => { card.classList.remove('entering'); busy = false; }));
      }, 320);
    };
    const tick = () => {
      clearTimeout(timer);
      if (visible && !held && !still() && !document.hidden) timer = setTimeout(() => { show(1); tick(); }, 11000);
    };
    nextBtn.addEventListener('click', () => { show(1); tick(); });
    langBtn.addEventListener('click', () => {
      lang = lang === 'de' ? 'en' : 'de';
      langBtn.setAttribute('aria-pressed', String(lang === 'en'));
      langBtn.textContent = lang === 'en' ? 'Deutsch' : 'English';
      langBtn.lang = lang === 'en' ? 'de' : 'en';
      nextBtn.firstChild.textContent = lang === 'en' ? 'Next one ' : 'Nächster Text ';
      paint(); tick();
    });
    filters.forEach((btn) => btn.addEventListener('click', () => {
      filter = btn.dataset.filter;
      filters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      deal(); pos = -1; show(1); tick();
    }));
    stage.addEventListener('pointerenter', () => { held = true; tick(); });
    stage.addEventListener('pointerleave', () => { held = false; tick(); });
    stage.addEventListener('focusin', () => { held = true; tick(); });
    stage.addEventListener('focusout', () => { held = false; tick(); });
    document.addEventListener('visibilitychange', tick);
    let loaded = false;
    new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible && !loaded) {
        loaded = true;
        fetch(stage.dataset.facts).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((data) => {
          texts = data.texts;
          deal();
          controls.hidden = false;
          // Der Text aus dem HTML bleibt zuerst stehen, danach geht es zufällig weiter.
          tick();
        }).catch(() => { loaded = false; });
      }
      tick();
    }, { rootMargin: '300px 0px' }).observe(stage);
  });

  // ---------- Allgorithmus: Schritte des Fachgespräch-Baukastens wechseln das Bild ----------
  document.querySelectorAll('[data-talk]').forEach((talk) => {
    const shots = [...talk.querySelectorAll('.talk-stage img')];
    const steps = [...talk.querySelectorAll('.talk-steps button')];
    const modes = [...talk.querySelectorAll('.talk-modes button')];
    const pick = (btn) => {
      const name = btn.dataset.shot;
      shots.forEach((img) => img.classList.toggle('on', img.dataset.name === name));
      const isMode = modes.includes(btn);
      const third = isMode || btn === steps[2];
      steps.forEach((s, i) => s.setAttribute('aria-pressed', String(i === 2 ? third : s === btn)));
      modes.forEach((m) => m.setAttribute('aria-pressed', String(third && (isMode ? m === btn : m.dataset.shot === name))));
    };
    [...steps, ...modes].forEach((btn) => btn.addEventListener('click', () => pick(btn)));
  });

  const driftLayers = [...document.querySelectorAll('[data-drift]')].map((el) => ({ el, amount: Number(el.dataset.drift), top: 0, height: 0, strip: el.matches('.theme-row') }));
  // Auf schmalen Bildschirmen wischt man die Bildreihen selbst. Dort bewegt sie kein Skript, das Wischen gehört
  // allein dem Browser. Die Bilder werden geladen und entschlüsselt, bevor die Reihe ins Bild kommt.
  const swipe = matchMedia('(max-width: 920px)');
  const STRIPS = '.look-strip, .aboard-grid, .theme-row';
  depthLayers.forEach((layer) => { layer.strip = Boolean(layer.el.closest(STRIPS)); });
  const settle = () => {
    if (!swipe.matches) return;
    [...depthLayers, ...driftLayers].forEach((layer) => { if (layer.strip) layer.el.style.translate = layer.el.style.transform = ''; });
  };
  swipe.addEventListener('change', settle);
  settle();
  const stock = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    stock.unobserve(entry.target);
    entry.target.querySelectorAll('img').forEach((img) => {
      img.loading = 'eager';
      img.decoding = 'sync';
      img.decode?.().catch(() => {});
    });
  }), { rootMargin: '1400px 0px' });
  document.querySelectorAll(STRIPS).forEach((strip) => stock.observe(strip));
  // Der Fortschrittsbalken oben: eine Schiene, darauf die Rakete mit echter Flamme. Beim Hochscrollen wendet sie.
  const flight = document.querySelector('.flight');
  if (flight) {
    flight.innerHTML = `
      <i class="flight-trail"></i>
      <div class="flight-ship"><div class="flight-turn">
        <i class="flight-wake"></i><i class="fire"><i></i></i>
        <svg viewBox="0 0 132 48" width="66" height="24">
          <defs>
            <linearGradient id="fl-hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#e9ebf6"/><stop offset=".62" stop-color="#a9aecb"/><stop offset="1" stop-color="#4a4f73"/></linearGradient>
            <linearGradient id="fl-fin" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8f9c"/><stop offset=".5" stop-color="#e8437a"/><stop offset="1" stop-color="#7b2a86"/></linearGradient>
            <linearGradient id="fl-low" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c23a74"/><stop offset="1" stop-color="#4a1c62"/></linearGradient>
            <linearGradient id="fl-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8fbff"/><stop offset=".35" stop-color="#4fd8ea"/><stop offset="1" stop-color="#124a7a"/></linearGradient>
            <linearGradient id="fl-nose" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb3bb"/><stop offset=".5" stop-color="#ff6476"/><stop offset="1" stop-color="#8d2a5c"/></linearGradient>
          </defs>
          <path d="M44 12 24 1.5Q18-.6 14 1L25 14Z" fill="url(#fl-fin)"/>
          <path d="M6 17.5h10v13H6q-2.6-6.5 0-13Z" fill="#23263d"/><path d="M6.4 19.4h9v2.2h-9.8Z" fill="#7d84ad"/>
          <path d="M14 14C44 6.5 84 6.5 108 15q14 5 21 9-7 4-21 9C84 41.5 44 41.5 14 34q-3.4-10 0-20Z" fill="url(#fl-hull)"/>
          <path d="M106 14.4q15 5 23 9.6-8 4.6-23 9.6 4.6-9.6 0-19.2Z" fill="url(#fl-nose)"/>
          <path d="M30 11q3.2 13 0 26M100 12.7q4.6 11.3 0 22.6" fill="none" stroke="#5a608a" stroke-width="1" opacity=".6"/>
          <path d="M22 13.6C50 8 82 8 103 13.4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M66 15.5h16q9 1 13 7.5-6 4.5-14 4.5H66q-5 0-5-6t5-6Z" fill="#23263d"/><path d="M67 17.2h14.5q7 .8 10.2 5.4-5 3.2-11 3.2H67q-3.7 0-3.7-4.3t3.7-4.3Z" fill="url(#fl-glass)"/>
          <path d="M67.5 18.8h11" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>
          <circle cx="40" cy="23" r="2.3" fill="#ffd65a"/><circle cx="48" cy="23" r="1.5" fill="#fff" opacity=".8"/>
          <path d="M46 34 25 46.5q-6 2-10 .5L24 33Z" fill="url(#fl-low)"/><path d="M42 27.5 18 31q-6 1.5-9 0l12-6Z" fill="url(#fl-fin)"/>
        </svg>
      </div></div>`;
  }
  const rocket = flight?.querySelector('.flight-ship');
  const turning = flight?.querySelector('.flight-turn');
  const engine = flight?.querySelector('.fire');
  const trail = flight?.querySelector('.flight-trail');
  let heading = 1;
  let viewport = innerHeight;
  let range = 1;
  let lastY = scrollY;
  let lastFrame = 0;
  let pace = 0; // geglättetes Scrolltempo in Pixeln je Bild
  let lean = 0;
  let queued = false;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // Bühnen melden sich mit track() an und bekommen beim Scrollen ihren Fortschritt:
  // pass läuft von 0 (unten ins Bild) bis 1 (oben hinaus), pin von 0 bis 1, solange eine hohe Bühne haftet.
  const tracks = [];
  const track = (el, fn) => { if (el) tracks.push({ el, fn, top: 0, height: 0 }); };
  const onMeasure = [];
  const onFrame = [];

  function measure() {
    viewport = innerHeight;
    range = Math.max(1, document.documentElement.scrollHeight - viewport);
    const y = scrollY;
    for (const layer of [...depthLayers, ...driftLayers]) {
      // Gemessen wird der unbewegte Elternteil, damit die eigene Verschiebung nicht mitzählt.
      const box = layer.el.parentElement.getBoundingClientRect();
      layer.top = box.top + y;
      layer.height = box.height;
    }
    for (const t of tracks) {
      const box = t.el.getBoundingClientRect();
      t.top = box.top + y;
      t.height = box.height;
    }
    onMeasure.forEach((fn) => fn());
    queue();
  }

  function frame() {
    queued = false;
    const y = scrollY;
    const velocity = y - lastY;
    lastY = y;
    // Das Tempo klingt nach Zeit ab, nicht nach Bildern, damit es auf jedem Gerät gleich schnell zur Ruhe kommt.
    const now = performance.now();
    const gap = clamp(now - lastFrame, 4, 400);
    lastFrame = now;
    pace += (velocity * 16.7 / gap - pace) * (1 - Math.exp(-gap / 75));
    if (Math.abs(pace) < 0.3) pace = 0;
    else queue();
    if (!still()) {
      for (const { el, speed, loop } of skyLayers) {
        let shift = y * speed;
        if (loop) shift %= loop;
        else shift = Math.min(shift, viewport * 0.25);
        el.style.transform = `translate3d(0, ${(-shift).toFixed(1)}px, 0)`;
      }
      // Was weit weg vom Bildschirm liegt, wird erst wieder bewegt, wenn es näher kommt.
      const far = (layer) => layer.top > y + viewport * 1.6 || layer.top + layer.height < y - viewport * 0.6;
      for (const layer of depthLayers) {
        if (far(layer) || (layer.strip && swipe.matches)) continue;
        const offset = (layer.top + layer.height / 2 - y - viewport / 2) / viewport;
        layer.el.style.translate = `0 ${(offset * layer.amount).toFixed(1)}px`;
      }
      for (const layer of driftLayers) {
        if (far(layer) || (layer.strip && swipe.matches)) continue;
        const offset = (layer.top + layer.height / 2 - y - viewport / 2) / viewport;
        layer.el.style.transform = `translate3d(${(offset * layer.amount).toFixed(1)}px, 0, 0)`;
      }
    }
    if (rocket && trail) {
      const progress = Math.min(1, Math.max(0, y / range));
      lean += (clamp(Math.abs(pace) * 0.16, 0, 5) - lean) * 0.12;
      if (pace > 1.5 && heading < 0) { heading = 1; turning.classList.remove('back'); }
      if (pace < -1.5 && heading > 0) { heading = -1; turning.classList.add('back'); }
      const width = document.documentElement.clientWidth;
      rocket.style.transform = `translate3d(${(progress * (width - 84)).toFixed(1)}px, 0, 0) rotate(${(lean * heading).toFixed(2)}deg)`;
      trail.style.transform = `translate3d(${(progress * (width - 84) + 40 - width).toFixed(1)}px, 0, 0)`;
      // Schub: im Stand ein kurzes, ruhiges Feuer, beim Scrollen wird es lang.
      engine.style.setProperty('--thrust', (0.62 + clamp(Math.abs(pace) / 34, 0, 1) * 0.85).toFixed(2));
      flight.classList.toggle('on', y > 60);
      if (lean > 0.05) queue();
    }
    for (const t of tracks) {
      if (y + viewport * 1.4 < t.top || y > t.top + t.height + viewport * 0.4) continue;
      t.fn({ y, view: viewport, pass: (y + viewport - t.top) / (t.height + viewport), pin: (y - t.top) / Math.max(1, t.height - viewport) });
    }
    onFrame.forEach((fn) => fn(y));
    window.sonnen?.busy(Math.abs(pace) > 4);
  }

  function queue() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(frame);
    }
  }

  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', measure);
  addEventListener('load', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);
  reduce.addEventListener('change', () => {
    if (still()) {
      skyLayers.forEach(({ el }) => { el.style.transform = ''; });
      depthLayers.forEach(({ el }) => { el.style.translate = ''; });
      driftLayers.forEach(({ el }) => { el.style.transform = ''; });
    }
    queue();
  });
  measure();

  // ---------- Nebel-Knöpfe ----------
  // Leichte Berührung: Licht sammelt sich an der Stelle, eine Welle läuft nach außen, der Nebel lehnt
  // sich ein wenig zum Finger. Ein Klick lässt eine helle Wolke aufblühen. Der Knopf selbst bewegt sich
  // nicht, damit der Nebel hinter dem übrigen Inhalt bleibt.
  const buttons = [...document.querySelectorAll('.nebula-btn')];
  buttons.forEach((btn) => {
    const cloud = btn.querySelector('.cloud');
    if (!cloud) return;
    const spot = document.createElement('b');
    spot.className = 'spot';
    cloud.append(spot);
    const place = (event) => {
      const box = btn.getBoundingClientRect();
      // Spot und Welle liegen im Nebel, der größer ist als der Knopf und mittig darüber sitzt.
      const x = event.clientX - box.left + (cloud.offsetWidth - box.width) / 2;
      const y = event.clientY - box.top + (cloud.offsetHeight - box.height) / 2;
      spot.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      // Der Nebel neigt sich ein paar Pixel zum Finger.
      const lx = ((event.clientX - box.left) / box.width - 0.5) * 10;
      const ly = ((event.clientY - box.top) / box.height - 0.5) * 6;
      cloud.style.translate = `calc(-50% + ${lx.toFixed(1)}px) calc(-50% + ${ly.toFixed(1)}px)`;
      return [x, y];
    };
    const release = () => {
      btn.classList.remove('touched');
      cloud.style.translate = '';
    };
    btn.addEventListener('pointerenter', (event) => {
      if (still()) return;
      place(event);
      btn.classList.add('touched');
    });
    btn.addEventListener('pointermove', (event) => { if (!still()) place(event); });
    btn.addEventListener('pointerleave', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('pointerup', (event) => { if (event.pointerType !== 'mouse') release(); });
    btn.addEventListener('pointerdown', (event) => {
      if (still()) return;
      const [x, y] = place(event);
      btn.classList.add('touched');
      const ripple = document.createElement('b');
      ripple.className = 'ripple';
      ripple.style.left = `${x.toFixed(1)}px`;
      ripple.style.top = `${y.toFixed(1)}px`;
      cloud.append(ripple);
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    });
    btn.addEventListener('click', () => {
      if (still()) return;
      const nova = document.createElement('b');
      nova.className = 'nova';
      cloud.append(nova);
      setTimeout(() => nova.remove(), 1700);
    });
  });

  // ---------- Neigung der Telefone zur Maus ----------
  const tilts = [...document.querySelectorAll('[data-tilt]')];
  let pointer = null;
  let tiltQueued = false;

  function tiltFrame() {
    tiltQueued = false;
    if (!pointer || still() || !finePointer.matches) return;
    for (const el of tilts) {
      const box = el.getBoundingClientRect();
      if (box.bottom < 0 || box.top > viewport) continue;
      const dx = (pointer.x - (box.left + box.width / 2)) / innerWidth;
      const dy = (pointer.y - (box.top + box.height / 2)) / innerHeight;
      el.style.transform = `perspective(1100px) rotateX(${(-dy * 9).toFixed(2)}deg) rotateY(${(dx * 12).toFixed(2)}deg)`;
      const glare = el.querySelector('.glare');
      if (glare) {
        glare.style.opacity = '1';
        glare.style.transform = `translate(${(dx * -40).toFixed(1)}%, ${(dy * -40).toFixed(1)}%)`;
      }
    }
  }

  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    pointer = { x: event.clientX, y: event.clientY };
    if (!tiltQueued) {
      tiltQueued = true;
      requestAnimationFrame(tiltFrame);
    }
  }, { passive: true });
  document.addEventListener('pointerleave', () => {
    pointer = null;
    for (const el of tilts) {
      el.style.transform = '';
      const glare = el.querySelector('.glare');
      if (glare) glare.style.opacity = '0';
    }
  });

  // ---------- Blick: Maus oder Neigung des Handys verschieben Ebenen gegeneinander ----------
  // data-look nennt den Weg in Pixeln. Die Sensorwerte bleiben im Browser und werden nirgends gespeichert.
  const aim = { x: 0, y: 0 };
  const gaze = { x: 0, y: 0 };
  let gazing = false;
  const onGaze = [];
  const lookLayers = [...document.querySelectorAll('[data-look]')].map((el) => ({ el, amount: Number(el.dataset.look), on: false }));
  const lookWatch = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const layer = lookLayers.find((l) => l.el === entry.target);
      if (layer) layer.on = entry.isIntersecting;
    }
  }, { rootMargin: '120px' });
  lookLayers.forEach((l) => lookWatch.observe(l.el));
  let gazed = 0;
  function gazeFrame(now) {
    // Träge und auf jedem Gerät gleich schnell: Die Maus zieht zügiger, die Neigung des Handys gemächlich nach.
    const dt = clamp(now - gazed, 4, 50);
    gazed = now;
    const pull = 1 - Math.exp(-dt / (finePointer.matches ? 170 : 330));
    gaze.x += (aim.x - gaze.x) * pull;
    gaze.y += (aim.y - gaze.y) * pull;
    window.sonnen?.look(gaze.x, gaze.y);
    for (const { el, amount, on } of lookLayers) {
      if (on) el.style.transform = `translate3d(${(gaze.x * amount).toFixed(1)}px, ${(gaze.y * amount * 0.7).toFixed(1)}px, 0)`;
    }
    onGaze.forEach((fn) => fn());
    if (Math.abs(aim.x - gaze.x) + Math.abs(aim.y - gaze.y) > 0.012 && !still()) requestAnimationFrame(gazeFrame);
    else gazing = false;
  }
  const wakeGaze = () => {
    if (gazing || still()) return;
    gazing = true;
    requestAnimationFrame(gazeFrame);
  };
  if (finePointer.matches) {
    addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      aim.x = -(event.clientX / innerWidth - 0.5) * 2;
      aim.y = -(event.clientY / innerHeight - 0.5) * 2;
      wakeGaze();
    }, { passive: true });
  } else if ('DeviceOrientationEvent' in window) {
    // Es wird nie um Erlaubnis gefragt: Wo sie fehlt, kommen keine Werte, und es bleibt bei der Bewegung durch Scrollen.
    // Gemessen wird die Richtung der Schwerkraft, denn die Winkel selbst springen, sobald man im Liegen von unten
    // auf das Handy schaut. Atmen, Zittern und langsames Absinken bleiben ohne Wirkung: Erst eine deutliche,
    // zügige Bewegung weckt das Bild, und sobald die Hand ruhig ist, steht es wieder ganz still.
    const WAKE = 0.06, REST = 0.018, REACH = 0.32; // im Bogenmaß: rund 3,5 Grad, 1 Grad, 18 Grad
    let low = null, slow = null, before = null, at = 0, moving = false, calm = 0;
    const pos = { x: 0, y: 0 };
    addEventListener('deviceorientation', (event) => {
      if (event.gamma === null || event.beta === null || still()) return;
      const b = event.beta * Math.PI / 180, c = event.gamma * Math.PI / 180;
      const pull = [Math.sin(c) * Math.cos(b), -Math.sin(b), -Math.cos(c) * Math.cos(b)];
      const now = performance.now();
      const dt = clamp((now - at) / 1000, 0.004, 0.2);
      at = now;
      if (!low || dt === 0.2) { low = [...pull]; slow = [...pull]; before = [...pull]; return; }
      const quick = 1 - Math.exp(-dt / 0.14), late = 1 - Math.exp(-dt / 0.8);
      for (let i = 0; i < 3; i++) {
        low[i] += (pull[i] - low[i]) * quick;
        slow[i] += (low[i] - slow[i]) * late;
      }
      const push = Math.hypot(low[0] - slow[0], low[1] - slow[1], low[2] - slow[2]);
      if (!moving && push > WAKE) { moving = true; calm = 0; }
      if (moving) {
        // Gezählt wird nur die Drehung seit dem letzten Messwert, dadurch springt beim Aufwachen nichts.
        const angle = screen.orientation?.angle || 0;
        const side = low[0] - before[0], tip = -(before[1] * low[2] - before[2] * low[1]);
        const [x, y] = angle === 90 ? [tip, -side] : angle === 270 ? [-tip, side] : angle === 180 ? [-side, -tip] : [side, tip];
        const home = 1 - Math.exp(-dt / 5);
        pos.x = clamp(pos.x + x - pos.x * home, -REACH, REACH);
        pos.y = clamp(pos.y + y - pos.y * home, -REACH, REACH);
        aim.x = pos.x / REACH;
        aim.y = pos.y / REACH;
        wakeGaze();
        calm = push < REST ? calm + dt : 0;
        if (calm > 0.35) moving = false;
      }
      before = [...low];
    });
    const shown = new Set();
    const tiltWatch = new IntersectionObserver((entries) => entries.forEach((e) => (e.isIntersecting ? shown.add(e.target) : shown.delete(e.target))));
    tilts.forEach((el) => { if (!el.closest(STRIPS)) tiltWatch.observe(el); });
    onGaze.push(() => shown.forEach((el) => {
      el.style.transform = `perspective(1100px) rotateX(${(gaze.y * -5).toFixed(2)}deg) rotateY(${(gaze.x * 8).toFixed(2)}deg)`;
      const glare = el.querySelector('.glare');
      if (glare) {
        glare.style.opacity = '.8';
        glare.style.transform = `translate(${(gaze.x * 26).toFixed(1)}%, ${(gaze.y * 22).toFixed(1)}%)`;
      }
    }));
  }

  // ---------- Feiertage: derselbe Kalender wie in der App ----------
  const easter = (year) => {
    const a = year % 19, b = Math.floor(year / 100), c = year % 100;
    const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const n = h + l - 7 * m + 114;
    return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1);
  };
  const feastOn = (day) => {
    const year = day.getFullYear(), month = day.getMonth() + 1, date = day.getDate();
    const days = (d) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    const since = days(day) - days(easter(year));
    const eve = new Date(year, 11, 24);
    const advent = days(eve) - eve.getDay() - 21;
    if (month === 1 && date <= 3) return 'newyear';
    if (month === 12 && date >= 29) return 'silvester';
    if (days(day) >= advent) return 'christmas';
    if (since >= -52 && since <= -47) return 'carnival';
    if (since >= -7 && since <= 1) return 'easter';
    if (since === 39) return 'ascension';
    if (since >= 48 && since <= 50) return 'pentecost';
    if ((month === 4 && date === 30) || (month === 5 && date === 1)) return 'mayday';
    if (month === 10 && date === 3) return 'unity';
    if (month === 10 && date >= 29) return 'halloween';
    if (month === 11 && (date === 10 || date === 11)) return 'martin';
    return null;
  };
  const feastWeather = { christmas: 'schnee', silvester: 'feuerwerk', newyear: 'feuerwerk', unity: 'feuerwerk', carnival: 'konfetti', easter: 'blueten', pentecost: 'blueten', mayday: 'blueten' };
  const today = feastOn(new Date());

  // ---------- Sternenfeld ----------
  // Nahe Sterne in vielen Tiefen auf einer Zeichenfläche. Beim schnellen Scrollen ziehen sie Lichtspuren, ab und zu
  // fällt eine Sternschnuppe. Gezeichnet wird nur, wenn sich etwas bewegt.
  const weather = { start: () => {} };
  const skyBox = document.querySelector('.sky');
  if (skyBox && !still()) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.className = 'stars-live';
    skyBox.querySelector('.stars-near')?.remove();
    skyBox.append(canvas);
    const amount = Number(skyBox.dataset.stars) || 130;
    const tones = ['#ffffff', '#ffffff', '#ffe9c4', '#cfe6ff', '#ffd7e6'];
    const stars = Array.from({ length: amount }, () => {
      const z = 0.05 + Math.random() ** 2.2 * 0.5;
      return { x: Math.random() * 1.1 - 0.05, y: Math.random(), z, r: 0.38 + z * 0.9, a: 0.3 + Math.random() * 0.5, c: tones[Math.floor(Math.random() * tones.length)] };
    });
    // Eine weiche Flocke, einmal gemalt und dann nur noch gestempelt
    const snow = document.createElement('canvas');
    snow.width = snow.height = 24;
    const flake = snow.getContext('2d');
    const soft = flake.createRadialGradient(12, 12, 0, 12, 12, 12);
    soft.addColorStop(0, 'rgba(255,255,255,1)');
    soft.addColorStop(0.35, 'rgba(240,247,255,.85)');
    soft.addColorStop(1, 'rgba(225,238,255,0)');
    flake.fillStyle = soft;
    flake.fillRect(0, 0, 24, 24);
    // Nach einem Tipp auf ein Fest fällt das Wetter vor dem Inhalt, sonst bleibt es dahinter.
    let veil = null;
    const frontAir = () => {
      if (!veil) {
        veil = document.createElement('canvas');
        veil.className = 'weather-front';
        document.body.append(veil);
      }
      const pen = veil.getContext('2d');
      const ratio = Math.min(1.5, devicePixelRatio || 1);
      if (veil.width !== Math.round(innerWidth * ratio) || veil.height !== Math.round(innerHeight * ratio)) {
        veil.width = Math.round(innerWidth * ratio);
        veil.height = Math.round(innerHeight * ratio);
        pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      return pen;
    };
    let w = 0, h = 0, busy = 0, meteor = null;
    let flakes = [], sparks = [], kind = '', until = -1e4, nextRocket = 0;
    const size = () => {
      const ratio = Math.min(1.5, devicePixelRatio || 1);
      // Die Höhe wächst nur, damit die ein- und ausfahrende Adressleiste nichts neu zeichnen lässt.
      if (innerWidth === w && innerHeight <= h) return;
      h = innerWidth === w ? Math.max(h, innerHeight) : innerHeight;
      w = innerWidth;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      canvas.style.height = `${h}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.lineCap = 'round';
    };
    const draw = (now) => {
      ctx.clearRect(0, 0, w, h);
      const span = h + 160;
      for (const s of stars) {
        let y = (s.y * span - lastY * s.z) % span;
        if (y < 0) y += span;
        const x = s.x * w + gaze.x * s.z * 70;
        ctx.globalAlpha = s.a;
        ctx.strokeStyle = s.c;
        ctx.lineWidth = s.r * 2;
        ctx.beginPath();
        ctx.moveTo(x, y - 80 + gaze.y * s.z * 50);
        ctx.lineTo(x, y - 79.99 + gaze.y * s.z * 50 + clamp(pace * s.z * 2.6, -150, 150));
        ctx.stroke();
      }
      if (meteor) {
        const t = (now - meteor.at) / 900;
        if (t >= 1) meteor = null;
        else {
          const x = meteor.x + meteor.dx * t, y = meteor.y + meteor.dy * t, k = Math.sin(t * Math.PI);
          const tail = ctx.createLinearGradient(x, y, x - meteor.dx * 0.28 * k, y - meteor.dy * 0.28 * k);
          tail.addColorStop(0, 'rgba(255,250,235,.95)');
          tail.addColorStop(1, 'rgba(255,214,150,0)');
          ctx.globalAlpha = k;
          ctx.strokeStyle = tail;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - meteor.dx * 0.28 * k, y - meteor.dy * 0.28 * k);
          ctx.stroke();
        }
      }
      const air = now < until + 1200 ? frontAir() : ctx;
      if (veil) veil.getContext('2d').clearRect(0, 0, veil.width, veil.height);
      for (const f of flakes) {
        const y = ((f.y * h + (now / 1000) * f.v - lastY * 0.3) % (h + 40) + h + 40) % (h + 40) - 20;
        const x = f.x * w + Math.sin(now / 1000 * f.s + f.p) * 22 + gaze.x * 24 * f.z;
        air.globalAlpha = f.a * weather.level;
        air.fillStyle = f.c;
        if (kind === 'schnee') {
          air.drawImage(snow, x - f.r * 1.5, y - f.r * 1.5, f.r * 3, f.r * 3);
        } else {
          air.save();
          air.translate(x, y);
          air.rotate(now / 1000 * f.s * 1.6 + f.p);
          air.scale(1, Math.abs(Math.cos(now / 1000 * f.s * 1.3 + f.p)) * 0.8 + 0.2);
          if (kind === 'konfetti') air.fillRect(-f.r * 1.7, -f.r, f.r * 3.4, f.r * 2);
          else { air.beginPath(); air.ellipse(0, 0, f.r * 2.1, f.r * 1.2, 0, 0, 6.3); air.fill(); }
          air.restore();
        }
      }
      if (sparks.length) {
        sparks = sparks.filter((p) => now - p.at < p.life);
        for (const p of sparks) {
          const t = (now - p.at) / 1000, k = 1 - (now - p.at) / p.life;
          const drag = 1 - Math.exp(-2.4 * t);
          air.globalAlpha = k * weather.level;
          air.fillStyle = p.c;
          air.beginPath();
          air.arc(p.x + p.vx * drag, p.y + p.vy * drag + 46 * t * t, 2.1 * k + 0.6, 0, 6.3);
          air.fill();
        }
      }
      ctx.globalAlpha = 1;
    };
    const loop = (now) => {
      busy = 0;
      // Feiertagswetter gibt es am Seitenanfang und nach einem Tipp auf ein Fest, sonst bleibt der Himmel ruhig.
      const wants = kind && !document.hidden && !still() && (now < until || (kind === feastWeather[today] && lastY < viewport * 1.1));
      weather.level = clamp((weather.level || 0) + (wants ? 0.02 : -0.03), 0, 1);
      if (wants && kind === 'feuerwerk' && now > nextRocket) {
        nextRocket = now + 700 + Math.random() * 1100;
        const x = w * (0.12 + Math.random() * 0.76), y = innerHeight * (0.12 + Math.random() * (now < until ? 0.6 : 0.34));
        const c = ['#ffc95a', '#ff6476', '#6cc8ff', '#45e2b4', '#c9a7ff', '#ffa6c9'][Math.floor(Math.random() * 6)];
        for (let i = 0; i < 34; i++) {
          const a = (i / 34) * 6.283, v = 70 + Math.random() * 60;
          sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c, at: now, life: 1100 + Math.random() * 500 });
        }
      }
      if (!wants && weather.level === 0) { flakes = []; if (!sparks.length && kind !== feastWeather[today]) kind = feastWeather[today] || ''; }
      draw(now);
      if (veil && now > until + 1200) { veil.remove(); veil = null; }
      if (meteor || wants || weather.level > 0 || veil) again();
    };
    const again = () => { if (!busy) busy = requestAnimationFrame(loop); };
    weather.start = (name, seconds = 0) => {
      if (still() || !name) return;
      kind = name;
      sparks = [];
      const paint = { schnee: ['#ffffff', '#e8f3ff'], konfetti: ['#ff6476', '#ffc95a', '#45e2b4', '#6cc8ff', '#c9a7ff'], blueten: ['#ffb7d2', '#ffd9e6', '#fff1c9'] }[name] || [];
      flakes = paint.length ? Array.from({ length: Math.round(clamp(w / 14, 26, 70)) }, () => {
        const z = Math.random();
        return { x: Math.random(), y: Math.random(), z, r: 1.2 + z * 2.1, v: 26 + z * 46, s: 0.4 + Math.random() * 0.9, p: Math.random() * 6.3, a: 0.3 + z * 0.45, c: paint[Math.floor(Math.random() * paint.length)] };
      }) : [];
      until = seconds ? performance.now() + seconds * 1000 : -1e4;
      again();
    };
    const wish = () => {
      setTimeout(() => {
        if (!document.hidden && !still()) {
          const left = Math.random() < 0.5;
          meteor = { at: performance.now(), x: w * (left ? 0.1 + Math.random() * 0.4 : 0.5 + Math.random() * 0.4), y: h * (0.05 + Math.random() * 0.3), dx: (left ? 1 : -1) * (220 + Math.random() * 200), dy: 120 + Math.random() * 120 };
          again();
        }
        wish();
      }, 7000 + Math.random() * 9000);
    };
    onMeasure.push(() => { size(); again(); });
    onFrame.push(() => { if (kind && !flakes.length && kind !== 'feuerwerk' && lastY < viewport) weather.start(kind); else if (!busy) draw(performance.now()); });
    onGaze.push(() => { if (!busy) draw(performance.now()); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) again(); });
    size();
    wish();
    if (feastWeather[today]) weather.start(feastWeather[today]);
  }

  // ---------- Etappen: wo bin ich, wie weit ist es noch? ----------
  // Eine kleine Pille unten zeigt den aktuellen Abschnitt. Ein Tipp öffnet die ganze Strecke.
  const stops = [...document.querySelectorAll('[data-stop]')];
  if (stops.length > 2) {
    const byTrain = document.body.dataset.route === 'zug';
    const car = byTrain
      ? '<svg viewBox="0 0 34 20" aria-hidden="true"><path d="M2 3h19q8 0 11 9 .8 4-3 4H2a1.6 1.6 0 0 1-1.6-1.6V4.6A1.6 1.6 0 0 1 2 3Z" fill="#f3f7f6"/><path d="M.4 11.4h31.4q.8 4.6-2.8 4.6H2A1.6 1.6 0 0 1 .4 14.4Z" fill="#368184"/><path d="M4 5.6h4v3.6H4zM10 5.6h4v3.6h-4z" fill="#ffc95a"/><path d="M20 5.6q5 .4 7.4 4H20Z" fill="#17303f"/></svg>'
      : '<span class="ship"><i class="fire"><i></i></i><img src="/allgorithmus/assets/welt/schiff-luna.webp" width="150" height="255" alt=""></span>';
    const nav = document.createElement('nav');
    nav.className = `route ${byTrain ? 'by-train' : 'by-rocket'}`;
    nav.setAttribute('aria-label', 'Auf dieser Seite');
    nav.innerHTML = `
      <ol class="route-list" id="strecke" hidden><span class="route-line" aria-hidden="true"><i></i></span><span class="route-car" aria-hidden="true">${car}</span></ol>
      <button type="button" class="route-pill" aria-expanded="false" aria-controls="strecke">
        <svg class="route-ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle class="go" cx="18" cy="18" r="15" pathLength="1"/></svg>
        <span class="visually-hidden">Abschnitt: </span><b></b><span class="num"></span>
      </button>`;
    const list = nav.querySelector('.route-list');
    const pill = nav.querySelector('.route-pill');
    const name = pill.querySelector('b');
    const count = pill.querySelector('.num');
    const go = nav.querySelector('.go');
    const rail = nav.querySelector('.route-line i');
    const mark = nav.querySelector('.route-car');
    const links = stops.map((stop, i) => {
      if (!stop.id) stop.id = `etappe-${i + 1}`;
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${stop.id}`;
      a.textContent = stop.dataset.stop;
      li.append(a);
      list.append(li);
      return a;
    });
    document.body.append(nav);
    let tops = [];
    let now = -1;
    const open = (yes) => {
      list.hidden = !yes;
      pill.setAttribute('aria-expanded', String(yes));
      if (yes) links[Math.max(0, now)]?.scrollIntoView({ block: 'nearest' });
    };
    pill.addEventListener('click', () => open(list.hidden));
    list.addEventListener('click', (event) => { if (event.target.closest('a')) open(false); });
    document.addEventListener('pointerdown', (event) => { if (!list.hidden && !nav.contains(event.target)) open(false); });
    nav.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !list.hidden) { open(false); pill.focus(); } });
    onMeasure.push(() => { tops = stops.map((stop) => stop.getBoundingClientRect().top + scrollY); });
    // Nach kurzer Ruhe zieht sich die Pille auf ihren Ring zurück, damit sie keinen Text verdeckt.
    let rest = 0, seen = -1;
    onFrame.push((y) => {
      if (Math.abs(y - seen) > 2) {
        seen = y;
        nav.classList.remove('calm');
        clearTimeout(rest);
        rest = setTimeout(() => nav.classList.add('calm'), 1500);
      }
      const at = y + viewport * 0.45;
      let i = 0;
      while (i + 1 < tops.length && tops[i + 1] <= at) i++;
      nav.classList.toggle('on', y > viewport * 0.5 && y < range - 60);
      go.style.strokeDashoffset = (1 - clamp(y / range, 0, 1)).toFixed(4);
      if (i === now) return;
      now = i;
      name.textContent = stops[i].dataset.stop;
      count.textContent = `${i + 1}/${stops.length}`;
      links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
      mark.style.transform = `translateY(${i * 44}px)`;
      rail.style.transform = `scaleY(${(i / (stops.length - 1)).toFixed(3)})`;
      if (!still()) name.animate?.([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.16, .84, .24, 1)' });
    });
  }

  // ---------- Ein Lauf in drei Zügen: das Telefon wechselt mit dem Text ----------
  const shots = [...document.querySelectorAll('.run-sticky .phone img')];
  const halo = document.querySelector('.run-sticky .halo');
  const stepWatch = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const step = Number(entry.target.dataset.step);
      shots.forEach((shot, i) => shot.classList.toggle('on', i === step));
      if (halo) halo.style.transform = `translateY(${(step - 1) * 14}%) scale(${1 + step * 0.1})`;
    }
  }, { rootMargin: '-50% 0px -50% 0px' });
  document.querySelectorAll('.run-step').forEach((step) => stepWatch.observe(step));

  // ---------- Rollzähler: jede Ziffer ist ein Streifen von 0 bis 9 ----------
  function build(el, text) {
    el.textContent = '';
    el.dataset.shape = text.replace(/\d/g, '0');
    for (const char of text) {
      if (/\d/.test(char)) {
        const digit = document.createElement('span');
        digit.className = 'digit';
        const strip = document.createElement('span');
        strip.className = 'strip';
        for (let n = 0; n < 10; n++) {
          const cell = document.createElement('span');
          cell.textContent = n;
          strip.append(cell);
        }
        digit.append(strip);
        el.append(digit);
      } else {
        const sep = document.createElement('span');
        sep.className = 'sep';
        sep.textContent = char;
        el.append(sep);
      }
    }
    el.getBoundingClientRect();
  }

  function roll(el, value) {
    const text = number(value);
    if (el.dataset.shape !== text.replace(/\d/g, '0')) build(el, text);
    const digits = text.replace(/\D/g, '');
    el.querySelectorAll('.strip').forEach((strip, i) => {
      strip.style.transform = `translateY(${-Number(digits[i]) * 10}%)`;
    });
  }

  document.querySelectorAll('.odo[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    const holder = el.closest('.reveal') || el;
    el.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'visually-hidden';
    label.textContent = number(target);
    el.after(label);
    if (still()) return;
    build(el, number(target));
    onReveal.set(holder, () => setTimeout(() => roll(el, target), 250));
    if (holder.classList.contains('in')) roll(el, target);
  });

  // ---------- Zünd-Demo: Module feuern nacheinander, der Zähler springt mit ----------
  document.querySelectorAll('[data-burn]').forEach((burn) => {
    const mods = [...burn.querySelectorAll('.burn-mods li')];
    const energyEl = burn.querySelector('.factor.e b');
    const focusEl = burn.querySelector('.factor.f b');
    const total = burn.querySelector('.burn-total .odo');
    const button = burn.querySelector('button');
    const label = button.querySelector('.label');
    const live = burn.querySelector('.burn-live');
    const base = { energy: Number(burn.dataset.energy), focus: Number(burn.dataset.focus) };
    let running = false;

    const bump = (el) => {
      el.classList.remove('bump');
      void el.offsetWidth;
      el.classList.add('bump');
      setTimeout(() => el.classList.remove('bump'), 280);
    };
    const show = (energy, focus) => {
      energyEl.textContent = number(energy);
      focusEl.textContent = number(focus);
      roll(total, energy * focus);
    };

    function run(byHand) {
      if (running) return;
      running = true;
      button.disabled = true;
      mods.forEach((mod) => mod.classList.remove('fire', 'done'));
      let energy = base.energy;
      let focus = base.focus;
      show(energy, focus);
      const gap = still() ? 0 : 780;
      mods.forEach((mod, k) => setTimeout(() => {
        mods.forEach((other) => other.classList.remove('fire'));
        if (k > 0) mods[k - 1].classList.add('done');
        mod.classList.add('fire');
        if (mod.dataset.energy) { energy += Number(mod.dataset.energy); bump(energyEl); }
        if (mod.dataset.focus) { focus += Number(mod.dataset.focus); bump(focusEl); }
        if (mod.dataset.times) { focus *= Number(mod.dataset.times); bump(focusEl); }
        show(energy, focus);
        if (byHand && navigator.vibrate) navigator.vibrate(k === mods.length - 1 ? [16, 50, 30] : 12);
      }, gap * (k + 1)));
      setTimeout(() => {
        mods.forEach((mod) => mod.classList.remove('fire'));
        mods.forEach((mod) => mod.classList.add('done'));
        running = false;
        button.disabled = false;
        label.textContent = 'Noch mal zünden';
        live.textContent = `Farbe ${number(energy)} mal Multiplikator ${number(focus)} ergibt ${number(energy * focus)} Punkte.`;
      }, gap * (mods.length + 1));
    }

    build(total, number(base.energy * base.focus));
    roll(total, base.energy * base.focus);
    button.addEventListener('click', () => run(true));
    const once = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      once.disconnect();
      setTimeout(() => run(false), 500);
    }, { threshold: 0.7 });
    once.observe(burn);
  });

  // ---------- Fallblatt-Überschrift für Öpen‑V ----------
  document.querySelectorAll('.flap').forEach((flap) => {
    const text = flap.textContent.trim().replace(/\s+/g, ' ');
    flap.textContent = '';
    let i = 0;
    text.split(' ').forEach((word, w) => {
      if (w > 0) {
        const space = document.createElement('span');
        space.className = 'sp';
        flap.append(space);
      }
      const box = document.createElement('span');
      box.style.whiteSpace = 'nowrap';
      box.setAttribute('aria-hidden', 'true');
      for (const char of word) {
        const ch = document.createElement('span');
        ch.className = 'ch';
        ch.textContent = char;
        ch.style.setProperty('--i', i++);
        box.append(ch);
      }
      flap.append(box);
    });
    const spoken = document.createElement('span');
    spoken.className = 'visually-hidden';
    spoken.textContent = text;
    flap.append(spoken);
    if (still()) return;
    flap.classList.add('wait');
    onReveal.set(flap, () => requestAnimationFrame(() => flap.classList.remove('wait')));
  });

  // ---------- Züge im Öpen‑V-Netz ----------
  // Jeder Zug folgt seiner Linie. Die Bahn wird einmal abgetastet und als Transform-Animation abgespielt.
  document.querySelectorAll('.network').forEach((svg) => {
    const lines = [...svg.querySelectorAll('path')];
    svg.querySelectorAll('[data-train]').forEach((train) => {
      const path = lines[Number(train.dataset.train)];
      if (!path || still() || !train.animate) return;
      const length = path.getTotalLength();
      const back = train.hasAttribute('data-back');
      const frames = [];
      for (let i = 0; i <= 60; i++) {
        const point = path.getPointAtLength(length * (back ? 1 - i / 60 : i / 60));
        frames.push({ transform: `translate(${point.x.toFixed(2)}px, ${point.y.toFixed(2)}px)` });
      }
      const duration = Number(train.dataset.dur) || 15000;
      const ride = train.animate(frames, { duration, iterations: Infinity });
      ride.currentTime = duration * (Number(train.dataset.at) || 0);
      train.classList.add('run');
    });
  });

  // ---------- Lebendige Screenshots ----------
  // Echte App-Bilder bekommen eine eigene Bewegungsebene: Planeten kreisen, Züge pendeln, die Tafel klappt.
  // Ohne JavaScript oder bei „Bewegung reduzieren“ bleibt das unveränderte Original stehen.
  const SVG = 'http://www.w3.org/2000/svg';
  const glint = (x, y, size, dur, delay) => `
    <g transform="translate(${x} ${y})"><path d="M0 -${size}Q.9 -.9 ${size} 0Q.9 .9 0 ${size}Q-.9 .9 -${size} 0Q-.9 -.9 0 -${size}Z" fill="#fff8e6" opacity="0">
      <animate attributeName="opacity" values="0;0;.95;0;0" keyTimes="0;.42;.5;.6;1" dur="${dur}s" begin="-${delay}s" repeatCount="indefinite"/>
      <animateTransform attributeName="transform" type="rotate" values="0;45" dur="${dur}s" begin="-${delay}s" repeatCount="indefinite"/></path></g>`;

  const scenes = {
    // Sternenkarte aus Allgorithmus: Planeten, Monde und Rakete ziehen auf denselben Ellipsen wie in der App.
    // Je Bahn: x, y und Tiefe als [Mitte, Cosinus, Sinus] der exzentrischen Anomalie, dazu Exzentrizität e und Startwinkel m.
    sternenkarte: (root) => {
      const TOP = 408.5;          // Lage der Karte im Bildschirm
      const SUN = [362.1, 749.2];
      const GOAL = [345.7, 832.8];
      const STEPS = 96;
      const file = (name) => `${root}assets/live/${name}.webp`;
      const num = (v) => +v.toFixed(1);
      const list = (rows) => rows.join(';');
      const track = (o, n) => Array.from({ length: n + 1 }, (_, i) => {
        const mean = o.m + 2 * Math.PI * i / n;
        let E = mean;
        for (let k = 0; k < 6; k += 1) E = mean + o.e * Math.sin(E);
        return [o.x, o.y, o.z].map(([c, a, b]) => c + a * Math.cos(E) + b * Math.sin(E));
      });
      const smooth = (angles) => angles.reduce((out, a) => { const last = out[out.length - 1] ?? a; out.push(a + 360 * Math.round((last - a) / 360)); return out; }, []);
      const turn = (type, values, dur) => `<animateTransform attributeName="transform" type="${type}" values="${list(values)}" dur="${dur}s" repeatCount="indefinite"/>`;
      const moon = (o, fill) => {
        const way = track(o, 32);
        const dot = `<circle r="${o.r}" fill="url(#${fill})"/>`;
        const move = turn('translate', way.map(([x, y]) => `${num(x)} ${num(y)}`), o.dur);
        const shown = (front) => `<animate attributeName="opacity" calcMode="discrete" dur="${o.dur}s" repeatCount="indefinite" values="${list(way.slice(0, -1).map((q) => (q[2] >= 0) === front ? 1 : 0))}"/>`;
        return [false, true].map((front) => `<g>${move}<g>${shown(front)}${dot}</g></g>`);
      };
      const planet = ({ dur, tone, size, shade, orbit, moons, fill, rings, trail }) => {
        const way = track(orbit, STEPS).map(([x, y, z]) => [x, y + TOP, z]);
        // Die Oberfläche bleibt stehen, nur der Schatten wandert mit der Sonne.
        const light = smooth(way.map(([x, y]) => Math.atan2(SUN[1] - y, SUN[0] - x) * 180 / Math.PI + 90));
        const parts = moons.map((m) => moon(m, fill));
        const disc = (name, d) => `<image href="${file(name)}" x="${-d / 2}" y="${-d / 2}" width="${d}" height="${d}"/>`;
        const half = (name) => rings ? `<image href="${file(name)}" x="-62" y="-33" width="124" height="66"/>` : '';
        // Ein Schimmer läuft dem Planeten auf seiner Bahn hinterher.
        const steps = way.map(([x, y], i) => i ? Math.hypot(x - way[i - 1][0], y - way[i - 1][1]) : 0);
        const run = steps.reduce((out, l) => { out.push((out[out.length - 1] || 0) + l); return out; }, []);
        const whole = run[run.length - 1];
        const tail = trail ? [[150, 0.16, 5], [70, 0.34, 3.4]].map(([part, opacity, width]) => `<path d="M${way.map(([x, y]) => `${num(x)} ${num(y)}`).join('L')}" fill="none" stroke="${trail}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}" stroke-dasharray="${part} ${num(whole - part)}">
          <animate attributeName="stroke-dashoffset" values="${list(run.map((l) => num(part - l)))}" dur="${dur}s" repeatCount="indefinite"/></path>`).join('') : '';
        return { way, svg: `${tail}<g>${turn('translate', way.map(([x, y]) => `${num(x)} ${num(y)}`), dur)}<g>${turn('scale', way.map((q) => (1 + 0.14 * q[2]).toFixed(3)), dur)}
          ${parts.map((m) => m[0]).join('')}${half('ring-hinten')}
          ${disc(`planet-${tone}`, size)}<g>${turn('rotate', light.map(num), dur)}${disc(`schatten-${tone}`, shade)}</g>
          ${half('ring-vorn')}${parts.map((m) => m[1]).join('')}</g></g>` };
      };
      const green = planet({ dur: 27, tone: 'gruen', size: 72, shade: 40, fill: 'sk-m1', trail: '#8df5e6',
        orbit: { e: 0.021, m: 0.091, x: [363.01, -42.36, -89.85], y: [339.63, 49.99, -23.56], z: [0, 0.203, -0.096] },
        moons: [{ r: 3.6, dur: 17, e: 0.2, m: 5.5, x: [6.17, -30.86, 8.66], y: [0.955, -4.77, -16.33], z: [1.77, -8.84, -30.24] }] });
      const blue = planet({ dur: 94, tone: 'blau', size: 112, shade: 62, fill: 'sk-m2', trail: '#a9c4ff', rings: true,
        orbit: { e: 0.045, m: 2.64, x: [372.29, -228.75, 13.65], y: [341.03, -7.44, -124.45], z: [0, -0.031, -0.521] },
        moons: [
          { r: 5.6, dur: 17, e: 0.06, m: 0.601, x: [-2.03, 33.81, 37.64], y: [1.22, -20.36, 18.22], z: [2.26, -37.71, 33.75] },
          { r: 5.6, dur: 27, e: 0.04, m: 6.11, x: [-1.33, 33.28, -59.36], y: [-1.28, 32.08, 17.96], z: [-2.38, 59.41, 33.26] }] });
      const grey = planet({ dur: 172, tone: 'grau', size: 104, shade: 58, fill: 'sk-m3',
        orbit: { e: 0.087, m: 2.36, x: [390, -321.74, -116.15], y: [335, 65.73, -180.7], z: [0, 0.262, -0.719] },
        moons: [
          { r: 5.3, dur: 17, e: 0.1, m: 0.905, x: [-0.18, 1.8, 47.7], y: [2.59, -25.89, 0.969], z: [4.79, -47.94, 1.79] },
          { r: 5.3, dur: 27, e: 0.08, m: 0.13, x: [-4.82, 60.21, -23.06], y: [-1, 12.49, 32.41], z: [-1.85, 23.13, 60.02] },
          { r: 5.3, dur: 37, e: 0.06, m: 0.91, x: [3.12, -51.95, -62.07], y: [-2.01, 33.58, -28], z: [-3.73, 62.18, -51.86] },
          { r: 5.3, dur: 47, e: 0.04, m: 2.25, x: [2.02, -50.62, 83.32], y: [1.8, -45.03, -27.31], z: [3.34, -83.39, -50.58] }] });
      // Die Rakete wartet am zuletzt geweckten Planeten und zeigt ihren Kurs zum Ziel, der Bogen wandert mit.
      const course = blue.way.map(([x, y]) => {
        const from = [x + 28, y - 28];
        const d = [GOAL[0] - from[0], GOAL[1] - from[1]];
        const bend = [from[0] + d[0] * 0.5 - d[1] * 0.22, from[1] + d[1] * 0.5 + d[0] * 0.22];
        const last = [GOAL[0] - bend[0], GOAL[1] - bend[1]];
        const cut = 40 / Math.max(1, Math.hypot(...last));
        const end = [GOAL[0] - last[0] * cut, GOAL[1] - last[1] * cut];
        return { from, d: `M${from.map(num).join(' ')}Q${[...bend, ...end].map(num).join(' ')}`, near: Math.hypot(...d) < 90, angle: Math.atan2(bend[1] - from[1], bend[0] - from[0]) * 180 / Math.PI + 90 };
      });
      const aim = smooth(course.map((q) => q.near ? 45 : q.angle));
      const crop = (x, y, w, h, clip) => `<g clip-path="url(#${clip})"><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"><image href="${root}assets/live/sternenkarte-live.webp" width="780" height="1688" preserveAspectRatio="none"/></svg></g>`;
      const pearl = (id, c1, c2) => `<radialGradient id="${id}" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>`;
      return `
        <defs>
          ${pearl('sk-m1', '#a1ede1', '#5f9a99')}${pearl('sk-m2', '#95b9ff', '#5672b8')}${pearl('sk-m3', '#9a9bb2', '#56576e')}
          <clipPath id="sk-goal"><circle cx="${GOAL[0]}" cy="${GOAL[1]}" r="19.4"/></clipPath>
          <clipPath id="sk-sign"><rect x="249.6" y="877.6" width="192" height="44.4" rx="22.2"/></clipPath>
        </defs>
        ${green.svg}
        ${crop(322, 809, 48, 48, 'sk-goal')}
        <circle cx="${GOAL[0]}" cy="${GOAL[1]}" r="42" fill="none" stroke="#ffd65a" stroke-width="2">
          <animate attributeName="r" values="42;64" dur="2.8s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values=".7;0" dur="2.8s" repeatCount="indefinite"/></circle>
        ${blue.svg}
        ${grey.svg}
        <g><animate attributeName="opacity" values="${list(course.map((q) => q.near ? 0 : 1))}" dur="94s" repeatCount="indefinite"/>
          <path fill="none" stroke="#ffd27a" stroke-opacity=".6" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="4 14">
            <animate attributeName="d" values="${list(course.map((q) => q.d))}" dur="94s" repeatCount="indefinite"/>
            <animate attributeName="stroke-dashoffset" values="0;-18" dur=".65s" repeatCount="indefinite"/></path></g>
        <g>${turn('translate', course.map((q) => q.from.map(num).join(' ')), 94)}<g>${turn('rotate', aim.map(num), 94)}
          <svg x="-7" y="8.5" width="14" height="33" viewBox="0 0 96 224"><image href="/assets/welt/flamme.webp" width="2880" height="224">
            <animate attributeName="x" calcMode="discrete" dur="1.2s" repeatCount="indefinite" values="${Array.from({ length: 30 }, (_, i) => -96 * i).join(';')}"/></image></svg>
          <image href="${file('rakete')}" x="-14" y="-39" width="28" height="78"/></g></g>
        ${crop(249, 877, 193, 46, 'sk-sign')}
        ${[[400, 132, 7, 6.5, 0], [455, 399, 9, 8, 2.4], [674, 447, 8, 7.2, 4.1], [179, 485, 8, 9.4, 1.2], [560, 997, 7, 6.8, 3.3], [717, 738, 7, 8.6, 5.5], [500, 358, 6, 7.7, 6.1], [100, 1077, 6, 9, 2.9]]
          .map(([x, y, s, d, o]) => glint(x, y, s, d, o)).join('')}`;
    },
    // Netzplan aus Öpen-V: Züge pendeln zwischen den Lieblingsorten, Signale laufen über die Linien
    netzplan: () => {
      const lines = [
        ['np-g', 'M176 1072.5L228 1020.5C246 1002.5 262 990.5 300 990.5L626 990.5', 480, '#e2ff9c', '#a6d84a', 10.5, 0],
        ['np-y', 'M184 1200.5L354 1370.5', 240, '#fff3a0', '#e8d23c', 8, 3.1],
        ['np-t', 'M458 1415L626 1415', 168, '#c9fff4', '#5fd0bd', 7, 1.7]
      ];
      const flow = ([id, , len, light], i) => `
        <use href="#${id}" fill="none" stroke="${light}" stroke-width="7" stroke-linecap="round" opacity=".5" stroke-dasharray="34 ${len + 40}">
          <animate attributeName="stroke-dashoffset" from="34" to="${-len - 6}" dur="${2.4 + i * 0.5}s" begin="-${i * 0.9}s" repeatCount="indefinite"/></use>`;
      const train = ([id, , , , color, dur, delay]) => `
        <g color="${color}"><use href="#np-train"/>
          <animateMotion dur="${dur}s" begin="-${delay}s" repeatCount="indefinite" rotate="auto" keyPoints="0;1;1;0;0" keyTimes="0;.4;.5;.9;1"
            calcMode="spline" keySplines=".55 0 .45 1;0 0 1 1;.55 0 .45 1;0 0 1 1"><mpath href="#${id}"/></animateMotion></g>`;
      return `
        <defs>
          ${lines.map(([id, d]) => `<path id="${id}" d="${d}"/>`).join('')}
          <g id="np-train"><rect x="-19" y="-10" width="38" height="20" rx="10" fill="#1d1f2e" stroke="#f6f2ff" stroke-width="2.6"/>
            <rect x="-11" y="-3.6" width="22" height="7.2" rx="3.6" fill="currentColor"/></g>
        </defs>
        ${lines.map(flow).join('')}
        <g transform="translate(117 1132)"><rect x="-68" y="-68" width="136" height="136" rx="34" fill="none" stroke="#f0a8ff" stroke-width="3">
          <animateTransform attributeName="transform" type="scale" values="1;1.22" dur="2.6s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values=".8;0" dur="2.6s" repeatCount="indefinite"/></rect></g>
        ${lines.map(train).join('')}`;
    }
  };

  // Fallblatt-Tafel aus Öpen-V als echte HTML-Ebene über dem Screenshot
  const tafel = (shot) => {
    const layer = document.createElement('div');
    layer.className = 'live-board';
    layer.setAttribute('aria-hidden', 'true');
    const widths = [4, 18, 5, 16];
    const pool = [
      ['U45', 'Westfalenhallen', 'Gleis 2'], ['S2', 'Duisburg Hbf', 'Gleis 4'], ['RB53', 'Iserlohn', 'Gleis 6'],
      ['U41', 'Clarenberg', 'Gleis 1'], ['RE11', 'Düsseldorf Hbf', 'Gleis 8'], ['U47', 'Aplerbeck', 'Gleis 2'],
      ['RE1', 'Hamm (Westf) Hbf', 'Gleis 7'], ['U49', 'Hafen', 'Gleis 1'], ['RB59', 'Soest', 'Gleis 3']
    ];
    let time = 23 * 60 + 25;
    const hhmm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    const rows = [
      ['U47', 'Westerfilde', 'Gleis 1', 2], ['U49', 'Hacheney', 'Gleis 2', 7], ['RE1', 'Aachen Hbf', 'Gleis 16 · +3 min', 8],
      ['S1', 'Solingen Hbf', 'Gleis 4', 9], ['RE3', 'Hamm (Westf) Hbf', 'Gleis 11', 12], ['RB59', 'Soest', 'Gleis 3', 15]
    ].map(([a, b, c, m]) => [a, b, c, time + m]);
    const text = (row) => [row[0], row[1], hhmm(row[3]), row[2]].map((value, c) => {
      const up = String(value).toUpperCase();
      return (c === 2 ? up.padStart(widths[c]) : up.padEnd(widths[c])).slice(0, widths[c]);
    });
    const cells = rows.map((row, r) => {
      const li = document.createElement('div');
      li.className = 'lb-row';
      li.style.setProperty('--r', r);
      layer.append(li);
      return text(row).map((value, c) => {
        const cell = document.createElement('span');
        cell.className = `lb-c${c}`;
        li.append(cell);
        return [...value].map((char) => {
          const ch = document.createElement('i');
          ch.textContent = char;
          cell.append(ch);
          return ch;
        });
      });
    });
    const clock = document.createElement('b');
    clock.className = 'lb-clock';
    clock.textContent = `Stand ${hhmm(time)}`;
    layer.append(clock);
    const flip = (ch, char, delay) => {
      if (ch.textContent === char) return;
      if (!ch.animate) { ch.textContent = char; return; }
      const fold = ch.animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-90deg)' }], { duration: 120, delay, easing: 'ease-in', fill: 'forwards' });
      fold.onfinish = () => {
        ch.textContent = char;
        fold.cancel();
        ch.animate([{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0deg)' }], { duration: 200, easing: 'cubic-bezier(.2, 1.5, .4, 1)' });
      };
    };
    const render = () => rows.forEach((row, r) => text(row).forEach((value, c) => cells[r][c].forEach((ch, k) => flip(ch, value[k], r * 90 + c * 50 + k * 22))));
    let next = 0;
    const tick = () => {
      time += 1;
      clock.textContent = `Stand ${hhmm(time)}`;
      if (rows[0][3] <= time) {
        rows.shift();
        const [line, to, where] = pool[next++ % pool.length];
        rows.push([line, to, where, rows[rows.length - 1][3] + 1 + Math.floor(Math.random() * 4)]);
      } else if (Math.random() < 0.3) {
        // Ab und zu ändert sich eine Prognose: Verspätung kommt dazu oder wird aufgeholt.
        const row = rows[1 + Math.floor(Math.random() * 4)];
        const late = Number((row[2].match(/\+(\d+)/) || [])[1] || 0);
        const shift = late && Math.random() < 0.5 ? -1 : 1;
        const now = Math.max(0, late + shift);
        row[2] = row[2].replace(/ · \+\d+ min$/, '') + (now ? ` · +${now} min` : '');
        row[3] += shift;
      }
      render();
    };
    shot.append(layer);
    // Eigenes Ziel: klappt als nächste Abfahrt in die oberste Zeile.
    const announce = (to) => {
      rows.unshift(['Ö1', to, 'Gleis 9 ¾', time + 5]);
      rows.pop();
      render();
    };
    return { start: () => setInterval(tick, 2600), announce };
  };

  document.querySelectorAll('[data-live]').forEach((shot) => {
    if (still()) return;
    const img = shot.querySelector('img');
    const kind = shot.dataset.live;
    const root = img.getAttribute('src').replace(/assets\/.*$/, '');
    const base = { sternenkarte: 'sternenkarte-live.webp', netzplan: 'netzplan-live.webp' }[kind];
    let timer = 0;
    let svg = null;
    let board = null;
    let visible = false;
    let built = false;
    const run = () => {
      const go = visible && !still() && !document.hidden;
      if (svg) go ? svg.unpauseAnimations() : svg.pauseAnimations();
      if (board) {
        clearInterval(timer);
        timer = go ? board.start() : 0;
      }
    };
    const build = () => {
      built = true;
      if (kind === 'tafel') {
        board = tafel(shot);
        shot.classList.add('is-live');
        run();
        return;
      }
      const view = kind === 'sternenkarte' ? '0 0 780 1688' : '0 0 800 1732';
      const next = new Image();
      next.src = `${root}assets/live/${base}`;
      next.decode().then(() => {
        svg = document.createElementNS(SVG, 'svg');
        svg.setAttribute('viewBox', view);
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('class', 'live-layer');
        svg.innerHTML = scenes[kind](root);
        img.src = next.src;
        shot.append(svg);
        shot.classList.add('is-live');
        run();
      }).catch(() => {});
    };
    if (kind === 'tafel') {
      document.querySelectorAll('[data-announce]').forEach((form) => {
        form.hidden = false;
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const field = form.querySelector('input');
          const to = field.value.trim();
          if (!to) { field.focus(); return; }
          if (!built) build();
          field.blur();
          // Eigene Ziele klappen auf dem Fallblatt, deshalb wechselt die Tafel dorthin zurück.
          document.querySelector('.board-pick button[data-tafel=""][aria-pressed="false"]')?.click();
          if (innerWidth < 921) shot.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(() => {
            board.announce(to);
            form.querySelector('output').textContent = `${to}: Abfahrt in 5 Minuten.`;
          }, innerWidth < 921 ? 700 : 120);
        });
      });
    }
    new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible && !built) build();
      run();
    }, { rootMargin: '200px 0px' }).observe(shot);
    document.addEventListener('visibilitychange', run);
    reduce.addEventListener('change', run);
  });

  // Tafel-Designs: echte App-Ansichten klappen im Screenshot wie ein Blatt herunter.
  const tafelShot = document.querySelector('[data-live="tafel"]');
  const tafelButtons = [...document.querySelectorAll('.board-pick button[data-tafel]')];
  if (tafelShot && tafelButtons.length) {
    const shotImg = tafelShot.querySelector('img');
    const root = shotImg.getAttribute('src').replace(/assets\/.*$/, '');
    const face = document.createElement('div');
    face.className = 'lb-face';
    face.hidden = true;
    const pic = document.createElement('img');
    pic.alt = '';
    face.append(pic);
    tafelShot.append(face);
    let turn = 0;
    tafelButtons.forEach((button) => button.addEventListener('click', () => {
      tafelButtons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      shotImg.alt = `Anzeigetafel in der App für Dortmund Hbf im Design ${button.textContent}, sechs Abfahrten mit Gleisen`;
      const name = button.dataset.tafel;
      const src = name ? `${root}assets/web/tafeln/${name}.webp` : '';
      const mine = ++turn;
      const loaded = src ? new Promise((done) => { const probe = new Image(); probe.onload = probe.onerror = done; probe.src = src; }) : Promise.resolve();
      loaded.then(() => {
        if (mine !== turn) return; // Ein neuerer Klick hat übernommen.
        const show = () => { face.hidden = !src; if (src) pic.src = src; };
        if (still() || !face.animate) { show(); return; }
        const fold = face.hidden ? Promise.resolve() : face.animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(90deg)' }], { duration: 200, easing: 'ease-in' }).finished;
        fold.then(() => {
          if (mine !== turn) return;
          show();
          if (src) face.animate([{ transform: 'rotateX(-100deg)' }, { transform: 'rotateX(8deg)', offset: .7 }, { transform: 'rotateX(0deg)' }], { duration: 520, easing: 'cubic-bezier(.3, .7, .4, 1)' });
        }).catch(() => {});
      });
    }));
  }

  // ---------- Bis ins Detail: Einstellungsseiten als Stapel ----------
  // Die gewählte Seite rückt nach vorn, die übrigen fächern sich dahinter auf. Ohne Eingriff blättert der Stapel langsam weiter.
  document.querySelectorAll('.tune-grid').forEach((grid) => {
    const buttons = [...grid.querySelectorAll('[data-tune]')];
    const shots = [...grid.querySelectorAll('[data-shot]')];
    const keys = buttons.map((button) => button.dataset.tune);
    let current = 0;
    let auto = 0;
    let touched = false;
    let visible = false;
    const pick = (index) => {
      current = index;
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      shots.forEach((shot) => {
        const k = (keys.indexOf(shot.dataset.shot) - index + keys.length) % keys.length;
        shot.style.setProperty('--k', k);
        shot.setAttribute('aria-hidden', String(k !== 0));
      });
    };
    const loop = () => {
      clearInterval(auto);
      auto = visible && !touched && !still() && !document.hidden ? setInterval(() => pick((current + 1) % keys.length), 4200) : 0;
    };
    buttons.forEach((button, i) => {
      button.addEventListener('click', () => { touched = true; loop(); pick(i); });
      button.addEventListener('mouseenter', () => { if (finePointer.matches) { touched = true; loop(); pick(i); } });
    });
    new IntersectionObserver((entries) => { visible = entries.some((entry) => entry.isIntersecting); loop(); }).observe(grid);
    document.addEventListener('visibilitychange', loop);
    pick(0);
  });

  // ---------- Bühne der Übersicht ----------
  // Beide App-Symbole kreisen auf eigenen, leicht gedrehten Ellipsen um die Sonne. Vorn liegen sie über der Sonne,
  // hinten dahinter. Jede App hat so viele Monde, wie die zweite Stelle ihrer Versionsnummer sagt (1.2.0.3 → 2).
  // Mit der Maus neigt sich die ganze Szene ein wenig.
  const moonColors = ['#ffa6c9', '#9a8bff', '#6cc8ff', '#ffc95a', '#8fdc7a', '#ff8a70', '#3fd3dc', '#f3eee5', '#c9a7ff'];
  document.querySelectorAll('.home-scene').forEach((scene) => {
    const tilt = scene.querySelector('.scene-tilt');
    const bodies = [...scene.querySelectorAll('.scene-body')].map((el) => ({
      el,
      orbit: scene.querySelector('#' + el.dataset.orbit),
      phase: Number(el.dataset.phase) || 0,
      period: (Number(el.dataset.period) || 60) * 1000,
      moons: []
    }));
    const setMoons = (body, version) => {
      const count = Math.min(12, Math.max(0, Number(String(version).split('.')[1]) || 0));
      const box = body.el.querySelector('.moons');
      box.textContent = '';
      body.moons = Array.from({ length: count }, (_, i) => {
        const moon = document.createElement('span');
        moon.className = 'moon';
        moon.style.setProperty('--c', moonColors[i % moonColors.length]);
        box.append(moon);
        // Innere Monde laufen schneller, wie bei Kepler.
        return { el: moon, ring: 0.98 + (i % 3) * 0.24, speed: 1 / (6 + (i % 3) * 3), phase: i / Math.max(1, count) };
      });
      body.el.querySelector('em').textContent = version;
    };
    for (const body of bodies) {
      setMoons(body, body.el.dataset.appVersion);
      appVersion(body.el.dataset.release).then((version) => { setMoons(body, version); place(performance.now()); }).catch(() => {});
    }
    let visible = false;
    let raf = 0;
    let start = performance.now();
    let offset = 0;
    const place = (now) => {
      const t = now - start + offset;
      for (const body of bodies) {
        const w = body.orbit.offsetWidth, h = body.orbit.offsetHeight;
        const cx = body.orbit.offsetLeft, cy = body.orbit.offsetTop; // Mitte, weil die Bahn um -50 % verschoben ist
        const turn = (Number(body.orbit.dataset.turn) || 0) * Math.PI / 180;
        const angle = (body.phase + t / body.period) * Math.PI * 2;
        const ex = Math.cos(angle) * w / 2, ey = Math.sin(angle) * h / 2;
        const x = cx + ex * Math.cos(turn) - ey * Math.sin(turn);
        const y = cy + ex * Math.sin(turn) + ey * Math.cos(turn);
        const depth = Math.sin(angle); // -1 hinten, 1 vorn
        const scale = 0.68 + 0.32 * (depth + 1) / 2;
        body.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${scale.toFixed(3)})`;
        body.el.style.zIndex = depth > 0 ? 2 : 0;
        body.el.style.opacity = (0.55 + 0.45 * (depth + 1) / 2).toFixed(2);
        const size = body.el.offsetWidth;
        for (const moon of body.moons) {
          const a = (moon.phase + t / 1000 * moon.speed) * Math.PI * 2;
          const near = Math.sin(a); // -1 hinter dem Symbol, 1 davor
          // Größe und Helligkeit folgen stufenlos der Entfernung. Die Ebene wechselt nur dort, wo der Mond
          // seitlich neben dem Symbol steht, deshalb sieht man den Wechsel nicht.
          moon.el.style.transform = `translate(${(Math.cos(a) * size * moon.ring).toFixed(1)}px, ${(near * size * moon.ring * 0.36).toFixed(1)}px) scale(${(0.86 + 0.24 * near).toFixed(3)})`;
          moon.el.style.opacity = (0.72 + 0.28 * near).toFixed(2);
          moon.el.style.zIndex = near > 0 ? 2 : 0;
        }
      }
    };
    const loop = (now) => { place(now); raf = requestAnimationFrame(loop); };
    const run = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (visible && !still() && !document.hidden) raf = requestAnimationFrame(loop);
      else place(performance.now());
    };
    // Beim Pausieren bleibt die Stellung erhalten, statt beim Fortsetzen zu springen.
    const pauseClock = () => { offset += performance.now() - start; start = performance.now(); };
    new IntersectionObserver((entries) => {
      const was = visible;
      visible = entries.some((entry) => entry.isIntersecting);
      if (was && !visible) pauseClock();
      if (!was && visible) start = performance.now();
      run();
    }).observe(scene);
    document.addEventListener('visibilitychange', () => { if (document.hidden) pauseClock(); else start = performance.now(); run(); });
    reduce.addEventListener('change', run);
    addEventListener('resize', () => place(performance.now()));
    onGaze.push(() => { if (visible) tilt.style.transform = `rotateX(${(gaze.y * 6).toFixed(2)}deg) rotateY(${(gaze.x * -8).toFixed(2)}deg)`; });
    // Ein Tipp auf die Sonne: Eine Lichtwelle läuft hinaus, und die Monde drehen kurz auf.
    const sun = scene.querySelector('.scene-sun');
    sun?.addEventListener('click', () => {
      if (still()) return;
      const wave = document.createElement('i');
      wave.className = 'sun-wave';
      sun.append(wave);
      wave.addEventListener('animationend', () => wave.remove(), { once: true });
      sun.classList.remove('poked');
      void sun.offsetWidth;
      sun.classList.add('poked');
      window.sonnen?.poke(sun);
      if (navigator.vibrate) navigator.vibrate(14);
      const from = performance.now();
      const spin = (now) => {
        const t = (now - from) / 1600;
        if (t >= 1) return;
        offset += 260 * Math.sin(t * Math.PI);
        requestAnimationFrame(spin);
      };
      requestAnimationFrame(spin);
    });
    place(performance.now());
  });

  // ---------- Graue Galaxie ----------
  // Kleine Geschichtsbilder bewegen sich nur, solange sie zu sehen sind.
  // Dauer-Animationen ruhen, solange ihr Abschnitt nicht zu sehen ist. Das spart Akku und hält das Scrollen flüssig.
  // Gruppen mit data-play regeln das selbst.
  if (document.getAnimations) {
    const troupes = new Map();
    const curtain = new IntersectionObserver((entries) => entries.forEach((entry) => {
      const troupe = troupes.get(entry.target);
      troupe.open = entry.isIntersecting;
      troupe.all.forEach((a) => {
        if (a.playState === 'idle' || !a.effect?.target?.isConnected) troupe.all.delete(a);
        else troupe.open ? a.play() : a.pause();
      });
    }), { rootMargin: '25% 0px' });
    const enlist = (a) => {
      const target = a.effect?.target;
      if (!a.animationName || a.timeline !== document.timeline || a.playState !== 'running' || a.effect.getTiming().iterations !== Infinity) return;
      if (!target || target.closest('[data-play], .sky')) return;
      const stage = target.closest('section, header, footer');
      if (!stage) return;
      if (!troupes.has(stage)) { troupes.set(stage, { open: true, all: new Set() }); curtain.observe(stage); }
      const troupe = troupes.get(stage);
      if (troupe.all.has(a)) return;
      troupe.all.add(a);
      if (!troupe.open) a.pause();
    };
    document.addEventListener('animationstart', (event) => event.target.getAnimations?.({ subtree: true }).forEach(enlist));
    document.getAnimations().forEach(enlist);
  }
  document.querySelectorAll('[data-play]').forEach((group) => {
    new IntersectionObserver((entries) => {
      group.classList.toggle('playing', entries.some((entry) => entry.isIntersecting));
    }, { rootMargin: '120px 0px' }).observe(group);
  });
  // Hintergrundplaneten: Erreicht ein grauer Planet die Bildmitte, bekommt er seine Farbe und behält sie.
  const greyPlanets = document.querySelectorAll('.greyworld .gp');
  const painted = { read: 0, played: 0 };
  const tellPainted = () => {
    const sum = painted.read + painted.played;
    document.querySelectorAll('[data-painted]').forEach((el) => {
      el.hidden = !sum;
      el.textContent = sum === 1 ? 'Beim Lesen hast du schon einen Planeten gefärbt.' : `Beim Lesen hast du schon ${number(sum)} Planeten gefärbt.`;
    });
  };
  if (greyPlanets.length) {
    const painter = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('lit');
        painted.read += 1;
        tellPainted();
        painter.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -42% 0px' });
    greyPlanets.forEach((planet) => painter.observe(planet));
  }

  // ---------- Die Geschichte als Bühne ----------
  // Die Bühne haftet am Bildschirm, der Fortschritt beim Scrollen erzählt: bunt, grau, „Warum?“, wieder bunt.
  document.querySelectorAll('[data-saga]').forEach((saga) => {
    if (still()) return;
    saga.classList.add('pinned');
    const space = saga.querySelector('.saga-space');
    const texts = [...saga.querySelectorAll('.saga-texts > li')];
    const planets = [...space.querySelectorAll('.sg-planet')];
    const crew = [...space.querySelectorAll('.sg-crew > span')];
    const dots = [...saga.querySelectorAll('.saga-dots i')];
    const set = (name, value) => space.style.setProperty(name, value.toFixed(3));
    let shown = -1;
    const heart = saga.querySelector('[data-sun]');
    track(saga, ({ pin }) => {
      const p = clamp(pin, 0, 1) * 4;
      const back = ease(p, 3.25, 3.7);
      const awake = 1 - ease(p, 0.75, 1.15) + back;
      set('--wake', awake);                                    // Sonne wach oder schlafend
      if (heart) window.sonnen?.level(heart, awake, true);
      set('--away', ease(p, 1.8, 2.4));                        // das System rückt nach hinten, der Boden kommt
      set('--luna', ease(p, 2, 2.4));
      set('--ask', ease(p, 2.35, 2.5) * (1 - ease(p, 2.98, 3.08)));
      set('--drop', ease(p, 2.62, 3.02));
      set('--bloom', ease(p, 3, 3.6));                         // Farbe breitet sich über den Boden aus
      planets.forEach((planet, i) => {
        const near = 0.95 + i * 0.15;
        planet.style.setProperty('--c', (1 - ease(p, near, near + 0.25) + ease(p, 3.4 + i * 0.09, 3.62 + i * 0.09)).toFixed(3));
      });
      crew.forEach((figure) => {
        const i = Number(figure.dataset.at);
        figure.style.setProperty('--on', ease(p, 2.15 + i * 0.05, 2.5 + i * 0.05).toFixed(3));
        figure.style.setProperty('--c', ease(p, 2.98 + i * 0.13, 3.14 + i * 0.13).toFixed(3));
      });
      const now = Math.min(3, Math.floor(p + 0.06));
      if (now !== shown) {
        shown = now;
        texts.forEach((text, i) => { text.classList.toggle('on', i === now); text.classList.toggle('past', i < now); });
        dots.forEach((dot, i) => dot.classList.toggle('on', i <= now));
      }
    });
  });

  // ---------- Mitmachen: Färbe einen Planeten ----------
  // Echte Fragen aus dem Katalog. Gerechnet wird wie in der App: Farbe mal Multiplikator, die Serie zählt mit.
  document.querySelectorAll('[data-paint]').forEach((game) => {
    const pool = JSON.parse(game.querySelector('script').textContent);
    const $ = (sel) => game.querySelector(sel);
    const world = $('.pw'), level = $('.pw-level'), hold = $('.pw-hold'), points = $('.pw-points'), goalEl = $('.pw-goal');
    const colour = $('.pw-hold img'), grey = $('.pw-grey');
    const ask = $('.paint-ask'), answers = $('.paint-answers'), after = $('.paint-after'), why = $('.paint-why'), next = $('.paint-next');
    const topic = $('.paint-topic'), tries = $('.paint-tries'), bubble = $('.paint-say span'), figure = $('.paint-figure');
    const worlds = [['blau', 'WLANtis', 210], ['orange', 'RAID-404 c', 240], ['gruen', 'Cachepunkt', 240]];
    const say = {
      hello: ['Stell dir das hier mal in Bunt vor!', 'Grau in Grau. Das ändern wir jetzt.', 'Neuer Planet, neue Fragen. Mein Lieblingsteil!'],
      right: ['Schnurrr! Richtig!', 'Gefangen! Die Antwort gehört uns.', 'Miau heißt übrigens: Bravo!'],
      wrong: ['Daneben gesprungen. Kenn ich.', 'Pfote drauf: Die nächste sitzt.'],
      won: ['Ich lande immer auf den Pfoten. Meistens.', 'Neugier hat noch keiner Katze geschadet. Nur dem Grau.'],
      lost: ['Die Farbe bleibt. Wir kommen wieder!', 'Neun Leben wären jetzt praktisch.']
    };
    const pickLine = (key) => { bubble.textContent = say[key][Math.floor(Math.random() * say[key].length)]; };
    let order = [], turn = 0, score = 0, goal = 210, streak = 0, left = 4, at = -1, done = false;
    const shuffle = (list) => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };
    // Je näher am Ziel, desto wärmer: Rot, Orange, Gold und am Ende Grün, wie in der App
    const near = () => { const k = score / goal; return k >= 1 ? '#7be08a' : k > 0.7 ? '#ffd65a' : k > 0.35 ? '#ffa155' : '#ff7a80'; };
    const fill = () => {
      const k = clamp(score / goal, 0, 1);
      const off = 100 - (k === 0 ? 0 : 14 + k * 80);
      level.style.transform = `translateY(${off.toFixed(1)}%)`;
      hold.style.transform = `translateY(${(-off).toFixed(1)}%)`;
      points.style.color = near();
      world.classList.toggle('full', k >= 1);
    };
    const count = (from, to) => {
      if (still()) { points.textContent = number(to); return; }
      const start = performance.now();
      const step = (now) => {
        const t = clamp((now - start) / 900, 0, 1);
        points.textContent = number(Math.round(from + (to - from) * (1 - (1 - t) ** 3)));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const triesText = () => { tries.textContent = left === 1 ? 'Letzter Versuch' : `Noch ${left} Versuche`; };
    const mood = (name) => { figure.src = figure.src.replace(/figur-luna-\w+/, `figur-luna-${name}`); };
    const deal = () => {
      if (turn >= order.length) { order = shuffle(pool.map((_, i) => i)); turn = 0; }
      const q = pool[order[turn++]];
      topic.textContent = q.t;
      ask.textContent = q.q;
      after.hidden = true;
      triesText();
      answers.replaceChildren(...shuffle(q.a.map((text, i) => ({ text, right: i === 0 }))).map(({ text, right }) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.addEventListener('click', () => answer(b, right, q));
        if (right) b.dataset.right = '';
        return b;
      }));
    };
    const splash = (hit) => {
      if (still()) return;
      const drop = document.createElement('i');
      drop.className = hit ? 'pw-drop' : 'pw-miss';
      world.append(drop);
      setTimeout(() => drop.remove(), 1500);
    };
    const answer = (button, right, q) => {
      if (answers.classList.contains('locked')) return;
      answers.classList.add('locked');
      [...answers.children].forEach((b) => { b.disabled = true; if ('right' in b.dataset) b.classList.add('right'); });
      if (!right) button.classList.add('wrong');
      left -= 1;
      let gain = 0;
      if (right) {
        streak += 1;
        gain = 60 * streak;
        const before = score;
        score += gain;
        splash(true);
        setTimeout(() => { fill(); count(before, score); }, still() ? 0 : 420);
      } else {
        streak = 0;
        splash(false);
      }
      if (navigator.vibrate) navigator.vibrate(right ? [12, 40, 22] : 30);
      done = score >= goal || left === 0;
      pickLine(score >= goal ? 'won' : left === 0 ? 'lost' : right ? 'right' : 'wrong');
      mood(right ? 'jubel' : 'ruhig');
      why.textContent = (right ? `Richtig! 60 Farbe × ${streak} = ${number(gain)} Punkte. ` : 'Leider nein. ') + q.w;
      if (score >= goal) {
        painted.played += 1;
        tellPainted();
        why.textContent += ` ${worlds[at][1]} leuchtet wieder!`;
        setTimeout(() => world.classList.add('party'), still() ? 0 : 900);
      }
      next.firstChild.textContent = done ? (score >= goal ? 'Nächster Planet ' : 'Noch ein Anlauf ') : 'Nächste Frage ';
      triesText();
      if (left === 0) tries.textContent = score >= goal ? 'Geschafft' : 'Keine Versuche mehr';
      after.hidden = false;
      next.focus({ preventScroll: true });
    };
    const land = (again) => {
      if (!again) at = (at + 1) % worlds.length;
      const [file, title, target] = worlds[at];
      const root = '/allgorithmus/assets/welt/';
      colour.src = `${root}planet-${file}.webp`;
      grey.src = `${root}planet-${file}-grau.webp`;
      $('.pw-name').textContent = title;
      goal = target;
      goalEl.textContent = number(goal);
      score = 0; streak = 0; left = 4; done = false;
      points.textContent = '0';
      world.classList.remove('party');
      fill();
      pickLine('hello');
      mood('ruhig');
    };
    next.addEventListener('click', () => {
      answers.classList.remove('locked');
      if (done) land(score < goal);
      deal();
      answers.firstElementChild?.focus({ preventScroll: true });
    });
    order = shuffle(pool.map((_, i) => i));
    land(false);
    deal();
    game.classList.add('ready');
  });

  // ---------- Die Crew: antippen und kennenlernen ----------
  document.querySelectorAll('[data-crew]').forEach((crew) => {
    const heads = [...crew.querySelectorAll('.crew-row button')];
    const cards = [...crew.querySelectorAll('.crew-card')];
    const row = crew.querySelector('.crew-row');
    const say = crew.querySelector('.crew-say');
    const line = say.querySelector('span');
    const turnOf = new Map();
    let chosen = 0, placing = 0;
    const place = () => {
      placing = 0;
      const box = crew.getBoundingClientRect(), head = heads[chosen].getBoundingClientRect();
      const middle = clamp(head.left + head.width / 2 - box.left, 26, box.width - 26);
      const wide = line.offsetWidth;
      const left = clamp(middle - wide * 0.42, 0, Math.max(0, box.width - wide));
      say.style.transform = `translate3d(${left.toFixed(1)}px, 0, 0)`;
      line.style.setProperty('--tail', `${clamp(middle - left, 24, wide - 24).toFixed(1)}px`);
    };
    const placeSoon = () => { placing ||= requestAnimationFrame(place); };
    row.addEventListener('scroll', placeSoon, { passive: true });
    onMeasure.push(placeSoon);
    const pick = (i, byHand) => {
      chosen = i;
      heads.forEach((head, k) => {
        head.setAttribute('aria-pressed', String(k === i));
        const img = head.querySelector('img');
        img.src = img.src.replace(/-(ruhig|jubel)\.webp/, k === i ? '-jubel.webp' : '-ruhig.webp');
      });
      cards.forEach((card, k) => card.classList.toggle('on', k === i));
      const lines = JSON.parse(cards[i].dataset.lines);
      const n = byHand ? ((turnOf.get(i) ?? 0) + 1) % lines.length : 0;
      turnOf.set(i, n);
      line.textContent = lines[n];
      say.style.setProperty('--c', heads[i].style.getPropertyValue('--c'));
      place();
      if (byHand && row.scrollWidth > row.clientWidth) row.scrollTo({ left: heads[i].offsetLeft - (row.clientWidth - heads[i].offsetWidth) / 2, behavior: still() ? 'instant' : 'smooth' });
      if (byHand && !still()) {
        line.animate?.([{ transform: 'scale(.86)', opacity: 0.2 }, { transform: 'scale(1.03)', opacity: 1, offset: 0.6 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
        heads[i].querySelector('img').animate?.([{ transform: 'translateY(0) scale(1.06, .92)' }, { transform: 'translateY(-26%) scale(.97, 1.05)', offset: 0.45 }, { transform: 'translateY(0) scale(1.07, .92)', offset: 0.82 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3, .7, .4, 1)' });
        if (navigator.vibrate) navigator.vibrate(12);
      }
    };
    heads.forEach((head, i) => head.addEventListener('click', () => pick(i, true)));
    crew.classList.add('ready');
    pick(0, false);
  });

  // ---------- Feiertagsfenster ----------
  document.querySelectorAll('[data-feasts]').forEach((box) => {
    const buttons = [...box.querySelectorAll('[data-feast]')];
    const image = box.querySelector('.porthole-now');
    const greet = box.querySelector('.feast-greet');
    const when = box.querySelector('.feast-when');
    const line = box.querySelector('.bubble-line span');
    let turn = 0;
    const pick = (button, byHand) => {
      const mine = ++turn;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      greet.textContent = button.dataset.greet;
      when.textContent = button.dataset.when;
      line.textContent = button.dataset.line;
      const src = `/allgorithmus/assets/welt/fenster-${button.dataset.feast}.webp`;
      const probe = new Image();
      probe.src = src;
      const show = () => {
        if (mine !== turn) return;
        image.src = src;
        image.alt = `Lunas Raketenfenster mit dem Schmuck für ${button.textContent.trim()}`;
        if (byHand && !still()) image.animate?.([{ opacity: 0, transform: 'scale(1.05) rotate(-3deg)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16, .84, .24, 1)' });
      };
      probe.decode ? probe.decode().then(show).catch(show) : (probe.onload = show);
      if (byHand) weather.start(feastWeather[button.dataset.feast], 7);
    };
    buttons.forEach((button) => button.addEventListener('click', () => pick(button, true)));
    // Ist gerade ein Fest, steht es schon im Fenster.
    const first = buttons.find((b) => b.dataset.feast === today);
    if (first) pick(first, false);
  });

  // ---------- Schlafende Sonnen: ein Tipp weckt sie ----------
  document.querySelectorAll('.sleepy').forEach((sun) => {
    sun.addEventListener('click', () => {
      const awake = sun.getAttribute('aria-pressed') !== 'true';
      sun.setAttribute('aria-pressed', String(awake));
      const art = sun.querySelector('[data-sun]');
      if (art) { window.sonnen?.level(art, awake ? 1 : 0); if (awake) window.sonnen?.poke(art); }
      if (navigator.vibrate) navigator.vibrate(awake ? [10, 40, 26] : 10);
    });
  });

  // Abflug: Die Sonne am Ende der Seite füllt sich mit Farbe, während man auf sie zufliegt.
  document.querySelectorAll('.dawn [data-sun]').forEach((sun) => track(sun.closest('.dawn'), ({ pass }) => window.sonnen?.level(sun, ease(pass, 0.12, 0.46), true)));

  // ---------- Stadt, Zugfenster und kleiner Planet ----------
  // Ebenen, die beim Scrollen seitlich und in der Höhe verschieden schnell wandern
  document.querySelectorAll('[data-city]').forEach((city) => {
    const layers = [...city.querySelectorAll('[data-x]')].map((el) => ({ el, x: Number(el.dataset.x), up: Number(el.dataset.up) || 0 }));
    let last = 0.5;
    const place = (pass) => {
      last = pass;
      if (still()) return;
      for (const { el, x, up } of layers) {
        el.style.transform = `translate3d(${(-pass * x + gaze.x * x * 0.08).toFixed(1)}px, ${((0.62 - pass) * up).toFixed(1)}px, 0)`;
      }
    };
    track(city, ({ pass }) => place(clamp(pass, 0, 1)));
    onGaze.push(() => { if (city.classList.contains('playing')) place(last); });
  });
  document.querySelectorAll('[data-window]').forEach((pane) => {
    // Vor dem Fenster ist es so hell wie gerade beim Besucher, bis er selbst eine Tageszeit wählt.
    const hour = new Date().getHours();
    const picks = [...pane.querySelectorAll('[data-time]')];
    const set = (name) => {
      pane.dataset.now = name;
      picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.time === name)));
    };
    set(hour >= 22 || hour < 6 ? 'nacht' : hour < 9 ? 'morgen' : hour < 18 ? 'tag' : 'abend');
    picks.forEach((b) => b.addEventListener('click', () => set(b.dataset.time)));
    // Wer schneller scrollt, fährt schneller.
    const layers = [...pane.querySelectorAll('.pane-layer')];
    let rate = 1;
    track(pane, () => {
      const target = 1 + Math.min(5, Math.abs(pace) * 0.14);
      if (Math.abs(target - rate) < 0.05) return;
      rate = target;
      layers.forEach((layer) => layer.getAnimations?.().forEach((a) => { a.playbackRate = rate; }));
    });
  });
  document.querySelectorAll('[data-little]').forEach((little) => {
    const ball = little.querySelector('.lp-ball');
    track(little, ({ pass }) => { if (!still()) ball.style.transform = `rotate(${(38 - pass * 76).toFixed(2)}deg)`; });
    little.querySelectorAll('.lp-crew button').forEach((button) => button.addEventListener('click', () => {
      little.querySelectorAll('.lp-crew button').forEach((b) => b.classList.toggle('talk', b === button && !b.classList.contains('talk')));
      if (!still()) button.querySelector('img').animate?.([{ transform: 'none' }, { transform: 'translateY(-34%) rotate(6deg)', offset: 0.45 }, { transform: 'none' }], { duration: 640, easing: 'cubic-bezier(.3, .7, .4, 1)' });
    }));
  });

  // ---------- Bahnhof: Der Zug fährt beim Scrollen ein, die Uhr geht richtig ----------
  document.querySelectorAll('[data-station]').forEach((station) => {
    const ride = station.querySelector('.st-train');
    const text = station.querySelector('.st-sign strong');
    track(station, ({ pass }) => {
      const t = clamp((pass - 0.12) / 0.4, 0, 1);
      const k = 1 - (1 - t) ** 3;
      if (!still()) ride.style.transform = `translate3d(${((k - 1) * 130).toFixed(2)}%, 0, 0)`;
      if (text) text.textContent = k > 0.985 ? 'Bitte einsteigen' : 'fährt ein';
    });
    const hands = ['h', 'm', 's'].map((n) => station.querySelector(`.clock-${n}`));
    let timer = 0;
    const tick = () => {
      const now = new Date();
      const s = now.getSeconds(), m = now.getMinutes(), h = now.getHours() % 12;
      hands[0].style.transform = `rotate(${h * 30 + m / 2}deg)`;
      hands[1].style.transform = `rotate(${m * 6}deg)`;
      // Bahnhofsuhren laufen etwas zu schnell und warten oben auf die neue Minute.
      hands[2].style.transform = `rotate(${Math.min(360, s * 6.2)}deg)`;
      hands[2].style.transitionDuration = s === 0 ? '0s' : '';
    };
    const run = (on) => { clearInterval(timer); timer = 0; if (on) { tick(); if (!still()) timer = setInterval(tick, 1000); } };
    new IntersectionObserver((entries) => run(entries.some((e) => e.isIntersecting))).observe(station);
    document.addEventListener('visibilitychange', () => { if (document.hidden) run(false); else run(true); });
    tick();
  });

  // ---------- Prompt-Blatt: Der Text schreibt sich, sobald man ihn erreicht ----------
  document.querySelectorAll('[data-type]').forEach((paper) => {
    if (still()) return;
    let i = 0;
    const walk = document.createTreeWalker(paper, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach((node) => {
      const words = node.textContent.split(/(\s+)/);
      node.replaceWith(...words.map((word) => {
        if (!word.trim()) return document.createTextNode(word);
        const span = document.createElement('span');
        span.className = 'tw';
        span.style.setProperty('--i', i++);
        span.textContent = word;
        return span;
      }));
    });
    paper.classList.add('typing');
    new IntersectionObserver((entries, watch) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      watch.disconnect();
      paper.classList.add('typed');
    }, { threshold: 0.35 }).observe(paper);
  });

  // ---------- Stand der Apps ----------
  document.querySelectorAll('[data-version-of]').forEach((el) => appVersion(el.dataset.versionOf).then((v) => { el.textContent = v; }).catch(() => {}));
  document.querySelectorAll('[data-news]').forEach((card) => {
    const repo = card.dataset.news;
    githubRelease(`${repo}/releases/latest`).catch(() => githubRelease(`${repo}/releases/tags/vorschau`)).then((release) => {
      const version = ((release.tag_name + ' ' + (release.name || '')).match(/\d+(?:\.\d+)+/) || [])[0];
      const date = new Date(release.published_at);
      if (version) card.querySelector('.news-version').textContent = version;
      if (!Number.isNaN(date.getTime())) {
        const el = card.querySelector('.news-date');
        el.dateTime = release.published_at;
        el.textContent = date.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
      }
    }).catch(() => {});
  });

  // ---------- Vergrößerte Screenshots ----------
  const viewer = document.querySelector('dialog.viewer');
  if (viewer && typeof viewer.showModal === 'function') {
    const picture = viewer.querySelector('img');
    const caption = viewer.querySelector('h3');
    let lastLink = null;
    document.querySelectorAll('.screen-link').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        lastLink = link;
        caption.textContent = link.dataset.caption;
        picture.alt = link.querySelector('img').alt;
        picture.src = link.href;
        viewer.showModal();
      });
    });
    viewer.addEventListener('click', (event) => { if (event.target === viewer) viewer.close(); });
    viewer.addEventListener('close', () => lastLink?.focus());
  }

  // Alle Bühnen sind angemeldet, jetzt einmal ausmessen und zeichnen.
  measure();
})();

// Die APK trägt ihre Version im Namen. Die Knöpfe zeigen deshalb auf die Release-Seite und holen sich,
// wenn GitHub antwortet, den direkten Link zur aktuellen Datei. Ohne Antwort bleibt die Release-Seite.
(() => {
  const keys = document.querySelectorAll('[data-apk]');
  if (!keys.length) return;
  githubRelease('allgorithmus/releases/latest')
    .then((release) => {
      const apk = release.assets.find((a) => /^Allgorithmus.*\.apk$/.test(a.name));
      const sum = release.assets.find((a) => /^Allgorithmus.*\.apk\.sha256$/.test(a.name));
      const version = release.tag_name.replace(/^allgorithmus-/, '');
      if (apk) keys.forEach((k) => { k.href = apk.browser_download_url; });
      if (apk) document.querySelectorAll('[data-apk-name]').forEach((n) => { n.textContent = apk.name; });
      if (sum) document.querySelectorAll('[data-apk-sum]').forEach((n) => { n.href = sum.browser_download_url; });
      document.querySelectorAll('[data-version]').forEach((n) => { n.textContent = version; });
    })
    .catch(() => {});
})();
