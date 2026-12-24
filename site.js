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

  const driftLayers = [...document.querySelectorAll('[data-drift]')].map((el) => ({ el, amount: Number(el.dataset.drift), top: 0, height: 0 }));
  const rocket = document.querySelector('.flight-rocket');
  const trail = document.querySelector('.flight-trail');
  let viewport = innerHeight;
  let range = 1;
  let lastY = scrollY;
  let lean = 0;
  let queued = false;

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
    queue();
  }

  function frame() {
    queued = false;
    const y = scrollY;
    if (!still()) {
      for (const { el, speed, loop } of skyLayers) {
        let shift = y * speed;
        if (loop) shift %= loop;
        else shift = Math.min(shift, viewport * 0.25);
        el.style.transform = `translate3d(0, ${(-shift).toFixed(1)}px, 0)`;
      }
      for (const layer of depthLayers) {
        const offset = (layer.top + layer.height / 2 - y - viewport / 2) / viewport;
        layer.el.style.translate = `0 ${(offset * layer.amount).toFixed(1)}px`;
      }
      for (const layer of driftLayers) {
        const offset = (layer.top + layer.height / 2 - y - viewport / 2) / viewport;
        layer.el.style.transform = `translate3d(${(offset * layer.amount).toFixed(1)}px, 0, 0)`;
      }
    }
    if (rocket && trail) {
      const progress = Math.min(1, Math.max(0, y / range));
      const velocity = y - lastY;
      lastY = y;
      lean += (Math.max(-14, Math.min(14, velocity * 0.5)) - lean) * 0.18;
      rocket.style.transform = `translate3d(${(progress * (document.documentElement.clientWidth - 40)).toFixed(1)}px, 0, 0) rotate(${lean.toFixed(2)}deg)`;
      trail.style.transform = `scaleX(${progress.toFixed(4)})`;
      if (Math.abs(lean) > 0.05) queue();
    }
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
  const ellipsePath = (cx, cy, rx, ry, deg) => {
    const t = (deg * Math.PI) / 180;
    const x = cx + rx * Math.cos(t), y = cy + ry * Math.sin(t);
    const ox = 2 * cx - x, oy = 2 * cy - y;
    return `M${x.toFixed(1)} ${y.toFixed(1)}A${rx} ${ry} 0 1 1 ${ox.toFixed(1)} ${oy.toFixed(1)}A${rx} ${ry} 0 1 1 ${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  // Umfang einer Ellipse nach Ramanujan, für die Spur hinter dem Planeten
  const ellipseLength = (rx, ry) => Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  const glint = (x, y, size, dur, delay) => `
    <g transform="translate(${x} ${y})"><path d="M0 -${size}Q.9 -.9 ${size} 0Q.9 .9 0 ${size}Q-.9 .9 -${size} 0Q-.9 -.9 0 -${size}Z" fill="#fff8e6" opacity="0">
      <animate attributeName="opacity" values="0;0;.95;0;0" keyTimes="0;.42;.5;.6;1" dur="${dur}s" begin="-${delay}s" repeatCount="indefinite"/>
      <animateTransform attributeName="transform" type="rotate" values="0;45" dur="${dur}s" begin="-${delay}s" repeatCount="indefinite"/></path></g>`;

  const scenes = {
    // Sternenkarte aus Allgorithmus: zwei Planeten ziehen ihre Bahn, Funkeln, Kurs zum Ziel
    sternenkarte: (root) => {
      const orbit = (id, cx, cy, rx, ry, deg, dur, sprite, size, trail) => {
        const len = ellipseLength(rx, ry);
        const d = ellipsePath(cx, cy, rx, ry, deg);
        const dash = (part, opacity, width) => `<path d="${d}" fill="none" stroke="${trail}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}" stroke-dasharray="${part} ${(len - part).toFixed(1)}" stroke-dashoffset="${part}">
          <animate attributeName="stroke-dashoffset" from="${part}" to="${(part - len).toFixed(1)}" dur="${dur}s" repeatCount="indefinite"/></path>`;
        return `<path id="${id}" d="${d}" fill="none"/>
          ${dash(150, 0.16, 3)}${dash(70, 0.28, 2.4)}
          <image href="${root}assets/live/${sprite}" width="${size}" height="${size}" x="${-size / 2}" y="${-size / 2}">
            <animateMotion dur="${dur}s" repeatCount="indefinite"><mpath href="#${id}"/></animateMotion></image>`;
      };
      return `
        <defs>
          <clipPath id="sk-gaps"><circle cx="566" cy="627" r="72"/><circle cx="657" cy="664" r="46"/></clipPath>
          <radialGradient id="sk-halo"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient>
        </defs>
        <g clip-path="url(#sk-gaps)" fill="none" stroke="rgb(200,215,212)" stroke-opacity=".15" stroke-width="2">
          <ellipse cx="397.5" cy="714.5" rx="238.5" ry="124.5"/><ellipse cx="389.5" cy="739" rx="341.5" ry="122"/>
        </g>
        <circle cx="371" cy="712" r="70" fill="url(#sk-halo)">
          <animate attributeName="opacity" values=".35;.9;.35" dur="5s" repeatCount="indefinite"/>
          <animate attributeName="r" values="62;76;62" dur="5s" repeatCount="indefinite"/></circle>
        <circle cx="405" cy="793" r="30" fill="none" stroke="#ffd65a" stroke-width="2">
          <animate attributeName="r" values="30;52" dur="2.8s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values=".7;0" dur="2.8s" repeatCount="indefinite"/></circle>
        <path id="sk-course" d="M50 430C88 540 150 630 226 662S350 765 398 789" fill="none"/>
        <circle r="5" fill="#ffe9a8"><animateMotion dur="3.6s" repeatCount="indefinite" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".5 0 .5 1"><mpath href="#sk-course"/></animateMotion>
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.8;1" dur="3.6s" repeatCount="indefinite"/></circle>
        <circle cx="51" cy="442" r="5" fill="#ffb15a"><animate attributeName="opacity" values=".9;.3;.8;.4;.9" dur=".9s" repeatCount="indefinite"/>
          <animate attributeName="r" values="5;3.5;5.5;4;5" dur=".9s" repeatCount="indefinite"/></circle>
        ${orbit('sk-mid', 397.5, 714.5, 238.5, 124.5, -44.9, 46, 'planet-teal.png', 120, '#7fe3d8')}
        ${orbit('sk-out', 389.5, 739, 341.5, 122, -38, 78, 'planet-violet.png', 76, '#c9a6ff')}
        <image href="${root}assets/live/ziel-schild.png" x="310" y="839" width="192" height="44"/>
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
    return { start: () => setInterval(tick, 2600) };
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
    if (finePointer.matches) {
      addEventListener('pointermove', (event) => {
        if (still() || !visible) return;
        const x = event.clientX / innerWidth - 0.5, y = event.clientY / innerHeight - 0.5;
        tilt.style.transform = `rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 14).toFixed(2)}deg)`;
      }, { passive: true });
    }
    place(performance.now());
  });

  // ---------- Graue Galaxie ----------
  // Kleine Geschichtsbilder bewegen sich nur, solange sie zu sehen sind.
  document.querySelectorAll('[data-play]').forEach((group) => {
    new IntersectionObserver((entries) => {
      group.classList.toggle('playing', entries.some((entry) => entry.isIntersecting));
    }, { rootMargin: '80px 0px' }).observe(group);
  });
  // Hintergrundplaneten: Erreicht ein grauer Planet die Bildmitte, bekommt er seine Farbe und behält sie.
  const greyPlanets = document.querySelectorAll('.greyworld .gp');
  if (greyPlanets.length) {
    const painter = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('lit');
        painter.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -42% 0px' });
    greyPlanets.forEach((planet) => painter.observe(planet));
  }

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
