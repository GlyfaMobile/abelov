<script>
  import { onMount } from 'svelte';
  import gsap from 'gsap';
  import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
  import { brand, courses, sections, contact, needs } from './lib/content.js';

  gsap.registerPlugin(ScrollToPlugin);

  const reducedMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let canvas;
  let sectionEls = $state([]);
  let scene = null;
  let t = $state(0);
  let noWebgl = $state(false);
  let splash = $state(true);
  let theme = $state(readTheme()); // 'light' | 'dark' | null (follow system)
  let systemDark = $state(false);
  const dark = $derived(theme ? theme === 'dark' : systemDark);

  let form = $state({ need: 'buy', name: '', phone: '', message: '' });
  let sent = $state(false);

  const current = $derived(Math.min(sections.length - 1, Math.floor(t)));
  const beatOf = (i) => {
    const n = sections[i].beats;
    if (current !== i) return current > i ? n - 1 : -1;
    return Math.min(n - 1, Math.floor((t - i) * n));
  };

  function readTheme() {
    try {
      return localStorage.getItem('abelov-theme');
    } catch {
      return null;
    }
  }
  function toggleTheme() {
    theme = dark ? 'light' : 'dark';
    try {
      localStorage.setItem('abelov-theme', theme);
    } catch {}
  }

  $effect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    scene?.setTheme(dark);
  });

  let starts = [];
  let maxScroll = 1;
  function measure() {
    starts = sectionEls.map((el) => el.offsetTop);
    maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    onScroll();
  }
  function onScroll() {
    const y = window.scrollY;
    let i = starts.length - 1;
    while (i > 0 && y < starts[i]) i--;
    const end = i < starts.length - 1 ? starts[i + 1] : maxScroll;
    const len = Math.max(1, end - starts[i]);
    t = i + Math.min(1, Math.max(0, (y - starts[i]) / len));
    scene?.setProgress(t);
  }

  function go(id, need) {
    if (need) form.need = need;
    const el = document.getElementById(id);
    if (!el) return;
    if (reducedMotion) window.scrollTo(0, el.offsetTop);
    else gsap.to(window, { duration: 1.2, scrollTo: { y: el.offsetTop }, ease: 'power2.inOut' });
  }

  function submit(e) {
    e.preventDefault();
    // TODO: send the enquiry somewhere real (email, WhatsApp or a database).
    sent = true;
    scene?.celebrate();
  }

  onMount(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    systemDark = mq.matches;
    const onMq = (e) => (systemDark = e.matches);
    mq.addEventListener('change', onMq);

    const minSplash = new Promise((r) => setTimeout(r, reducedMotion ? 1500 : 2500));
    const lowPower = window.innerWidth < 820 || (navigator.hardwareConcurrency ?? 8) <= 4;

    let cancelled = false;
    import('./lib/scene.js')
      .then(({ createScene }) => {
        if (cancelled) return;
        scene = createScene(canvas, {
          courses,
          accents: { sales: brand.sales, engineering: brand.engineering, academy: brand.academy },
          reducedMotion,
          lowPower,
          beats: sections.map((s) => s.beats),
        });
        scene.setTheme(dark);
        scene.setProgress(t);
      })
      .catch((err) => {
        console.warn('3D scene unavailable, showing the 2D layout.', err);
        noWebgl = true;
      })
      .finally(() => minSplash.then(() => (splash = false)));

    const onResize = () => {
      scene?.resize();
      measure();
    };
    const onMove = (e) => scene?.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove, { passive: true });
    measure();
    document.fonts?.ready.then(measure);

    // Dev only: /?t=2.3 jumps straight to that point of the story (2.3 = 30% into Engineering).
    const jump = import.meta.env.DEV ? parseFloat(new URLSearchParams(location.search).get('t')) : NaN;
    if (!Number.isNaN(jump)) {
      splash = false;
      requestAnimationFrame(() => {
        measure();
        const i = Math.min(starts.length - 1, Math.floor(jump));
        const end = i < starts.length - 1 ? starts[i + 1] : maxScroll;
        window.scrollTo(0, starts[i] + (jump - i) * (end - starts[i]));
      });
    }

    return () => {
      cancelled = true;
      mq.removeEventListener('change', onMq);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      scene?.destroy();
    };
  });
</script>

<canvas bind:this={canvas} class="stage" class:hidden={noWebgl} aria-hidden="true"></canvas>
{#if noWebgl}<div class="stage fallback" aria-hidden="true"></div>{/if}

{#if splash}
  <div class="splash" class:reduced={reducedMotion}>
    <div class="splash-mark">
      <svg viewBox="0 0 400 90" role="img" aria-label="Abelov">
        <text x="200" y="66" text-anchor="middle">ABELOV</text>
      </svg>
      <div class="bars">
        <span style="--c:{brand.sales}"></span>
        <span style="--c:{brand.engineering}"></span>
        <span style="--c:{brand.academy}"></span>
      </div>
    </div>
  </div>
{/if}

<header class="top">
  <button class="logo" onclick={() => go('hero')} aria-label="Abelov, back to top">
    ABELOV
    <span class="dots"><i style="--c:{brand.sales}"></i><i style="--c:{brand.engineering}"></i><i style="--c:{brand.academy}"></i></span>
  </button>
  <nav>
    {#each sections.filter((s) => s.nav) as s (s.id)}
      <a
        href={'#' + s.id}
        class:active={sections[current].id === s.id}
        style={s.accent ? `--accent:${s.accent}` : ''}
        onclick={(e) => {
          e.preventDefault();
          go(s.id);
        }}>{s.nav}</a
      >
    {/each}
  </nav>
  <button class="theme" onclick={toggleTheme} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
    {#if dark}
      <svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="4.5" fill="currentColor" /><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></g></svg>
    {:else}
      <svg viewBox="0 0 24 24" width="18" height="18"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor" /></svg>
    {/if}
  </button>
</header>

<main>
  {#each sections as s, i (s.id)}
    <section
      id={s.id}
      bind:this={sectionEls[i]}
      style="height: {s.id === 'contact' ? 'auto' : s.beats * 100 + 'vh'}; {s.accent ? `--accent:${s.accent}` : ''}"
      class="sec sec-{s.id}"
    >
      <div class="sticky">
        <div class="panel" class:in={current === i || (s.id === 'contact' && t >= 6)}>
          {#if s.eyebrow}<p class="eyebrow">{s.eyebrow}</p>{/if}
          {#if s.id === 'hero'}
            <h1>{s.title}</h1>
          {:else}
            <h2>{s.title}</h2>
          {/if}
          {#if s.body}<p class="body">{s.body}</p>{/if}

          {#if s.id === 'hero'}
            <div class="ctas">
              <button class="btn primary" style="--accent:{brand.sales}" onclick={() => go('sales')}>Shop</button>
              <button class="btn" style="--accent:{brand.engineering}" onclick={() => go('engineering')}>Book a repair</button>
              <button class="btn" style="--accent:{brand.academy}" onclick={() => go('academy')}>Join a class</button>
            </div>
            <p class="hint">Scroll to follow one laptop through all three sides of Abelov ↓</p>
          {/if}

          {#if s.cards}
            <ol class="cards" class:steps={s.steps}>
              {#each s.cards as c, j}
                <li class:shown={j <= beatOf(i)} class:active={j === beatOf(i)}>
                  {#if s.steps}<span class="num">{j + 1}</span>{/if}
                  <div>
                    <h3>{c.title}</h3>
                    <p>{c.text}</p>
                  </div>
                </li>
              {/each}
            </ol>
            {#if s.steps}
              <div class="progress" aria-hidden="true"><span style="width:{((beatOf(i) + 1) / s.beats) * 100}%"></span></div>
            {/if}
          {/if}

          {#if s.cta}
            <button class="btn primary" onclick={() => go('contact', s.cta.need)}>{s.cta.label}</button>
          {/if}

          {#if s.stats}
            <div class="stats">
              {#each s.stats as st}
                <div><strong>{st.value}</strong><span>{st.label}</span></div>
              {/each}
            </div>
            <div class="quotes">
              {#each s.quotes as q}
                <blockquote>“{q.text}”<cite>{q.who}</cite></blockquote>
              {/each}
            </div>
          {/if}

          {#if s.id === 'contact'}
            <dl class="details">
              <div><dt>Address</dt><dd>{contact.address}</dd></div>
              <div><dt>Hours</dt><dd>{contact.hours}</dd></div>
              <div><dt>Phone</dt><dd><a href="tel:{contact.phone.replace(/\s/g, '')}">{contact.phone}</a></dd></div>
              {#if contact.whatsapp}
                <div><dt>WhatsApp</dt><dd><a href="https://wa.me/{contact.whatsapp}" target="_blank" rel="noopener">Message us</a></dd></div>
              {/if}
            </dl>
            {#if sent}
              <div class="sent" role="status">
                <h3>We’ll be in touch.</h3>
                <p>Thanks{form.name ? `, ${form.name}` : ''}. Someone from Abelov will contact you soon.</p>
                <button class="btn" onclick={() => (sent = false)}>Send another</button>
              </div>
            {:else}
              <form onsubmit={submit}>
                <fieldset>
                  <legend>What do you need?</legend>
                  <div class="needs">
                    {#each needs as n}
                      <label class:on={form.need === n.value}>
                        <input type="radio" name="need" value={n.value} bind:group={form.need} />
                        {n.label}
                      </label>
                    {/each}
                  </div>
                </fieldset>
                <label>Name <input required bind:value={form.name} autocomplete="name" /></label>
                <label>Phone or WhatsApp <input required bind:value={form.phone} type="tel" autocomplete="tel" /></label>
                <label>Message <textarea rows="2" bind:value={form.message}></textarea></label>
                <button class="btn primary" type="submit">Send</button>
              </form>
            {/if}
          {/if}
        </div>
      </div>
    </section>
  {/each}
</main>

<footer>
  <div class="foot">
    <div>
      <strong>ABELOV</strong>
      <p>Sales · Engineering · IT Academy</p>
    </div>
    <nav>
      {#each sections.filter((s) => s.nav) as s (s.id)}
        <a href={'#' + s.id} onclick={(e) => { e.preventDefault(); go(s.id); }}>{s.nav}</a>
      {/each}
    </nav>
    <p class="small">© {new Date().getFullYear()} Abelov. All rights reserved.</p>
  </div>
</footer>
