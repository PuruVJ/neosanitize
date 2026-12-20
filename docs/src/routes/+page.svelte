<script lang="ts">
	import { Region } from 'ogygia';
	import Ground from '$lib/Ground.svelte';
	import soilLight from '$lib/art/foot-light-1440.webp?url';
	import soilDark from '$lib/art/foot-dark-1440.webp?url';
	import three from '../../../packages/neosanitize/bench/three-way.json';
	import purify from '../../../packages/neosanitize/bench/dompurify.json';

	const x = (n: number) => n.toFixed(1).replace(/\.0$/, '');

	// the code on this page goes through the same markdown + Shiki the docs use, baked at build
	const install = import.meta.og.md(`
\`\`\`sh
npm i neosanitize
\`\`\`
	`);
	const policy = import.meta.og.md(`
\`\`\`ts
import { Sanitizer } from 'neosanitize';
import { ugc } from 'neosanitize/presets';

// you build this once and reuse it
const clean = Sanitizer
  .builder(ugc)
  .build();

clean.sanitize(comment);
\`\`\`
	`);
	const dirty = import.meta.og.md(`
\`\`\`html
<p>Nice post!
  <img src="cat.png" onerror="steal()">
  <script>steal()<\/script>
  <a href="javascript:steal()">hi</a>
</p>
\`\`\`
	`);
	const kept = import.meta.og.md(`
\`\`\`html
<p>Nice post!
  <img src="cat.png">

  <a>hi</a>
</p>
\`\`\`
	`);
	const floor = import.meta.og.md(`
\`\`\`ts
const s = Sanitizer.builder()
  .allow('a', ['href', 'onclick'])
  .build();

s.sanitize('<a href="javascript:x()" onclick="x()">hi</a>');
// → '<a>hi</a>', even though you allowed both
\`\`\`
	`);
	const legacy = import.meta.og.md(`
\`\`\`ts
// before
import sanitize from 'sanitize-html';
// after: same calls, same output
import sanitize from 'neosanitize/legacy';
\`\`\`
	`);
</script>

<svelte:head>
	<title>neosanitize, an HTML sanitizer</title>
	<meta
		name="description"
		content="An HTML sanitizer with no dependencies. It keeps only the tags you allow, parses HTML the way browsers do, runs about {x(three.summary.modern)}× faster than sanitize-html and is about 3 KB in the browser."
	/>
</svelte:head>

<div class="ns-home" style="--soil-light: url({soilLight}); --soil-dark: url({soilDark})">
	<section class="ns-hero">
		<div class="ns-hero__copy">
			<div class="ns-hero__text">
			<h1 class="ns-hero__name ns-display">neosanitize</h1>
			<p class="ns-hero__sub ns-display">Clean up HTML you didn't write.</p>
			<p class="ns-hero__lede">
				Say someone posts a comment with HTML in it. Before it goes on your page, you run it through
				neosanitize, and it takes out every tag and attribute you didn't allow. It reads HTML the
				same way browsers do, so HTML that's built to look different to a browser won't fool it.
			</p>
			<div class="ns-btns">
				<a class="ns-btn ns-btn--go" href="/guide/introduction">get started →</a>
				<a class="ns-btn" href="/drop-in/legacy">coming from sanitize-html?</a>
				<a class="ns-btn" href="https://github.com/PuruVJ/neosanitize">github ↗</a>
			</div>
			</div>
			<div class="ns-core"><Ground piece="loom" eager /></div>
		</div>
		<div class="ns-hero__art"><Ground piece="hero" eager /></div>
	</section>

	<div class="ns-sheet">
		<section class="ns-intro">
			<h2 class="ns-display">Follow one comment</h2>
			<p>
				Here's a comment someone posted on your site, from the moment it shows up to the moment
				it's safe to put on your page.
			</p>
		</section>

		<section class="ns-step ns-step--a">
			<div class="ns-text">
				<h3 class="ns-display">Someone posts this</h3>
				<p>
					It looks like a friendly comment. But the image has an <code>onerror</code>, there's a
					<code>&lt;script&gt;</code>, and the link is a <code>javascript:</code> URL. Each of those
					runs their code on your page.
				</p>
			</div>
			<figure class="ns-card">
				<figcaption class="ns-label"><span>what they sent</span><span>html</span></figcaption>
				<div class="og-body ns-code"><Region of={dirty} /></div>
			</figure>
		</section>

		<section class="ns-step ns-step--b">
			<div class="ns-text">
				<h3 class="ns-display">You say what's allowed</h3>
				<p>
					You build a sanitizer once, with the tags and attributes you want. <code>ugc</code> is a
					ready-made set for comments and posts. You can add to it or take things out.
				</p>
			</div>
			<figure class="ns-card">
				<figcaption class="ns-label"><span>your code</span><span>neosanitize/presets</span></figcaption>
				<div class="og-body ns-code"><Region of={policy} /></div>
			</figure>
		</section>

		<section class="ns-step ns-step--a">
			<div class="ns-text">
				<h3 class="ns-display">And this is what you keep</h3>
				<p>
					The text, the image and the link stay. The <code>onerror</code>, the script and the
					<code>javascript:</code> URL are gone. It can also
					<a href="/engine/sanitizing#report-mode">tell you what it removed and why</a>.
				</p>
			</div>
			<figure class="ns-card">
				<figcaption class="ns-label"><span>what goes on your page</span><span>html</span></figcaption>
				<div class="og-body ns-code"><Region of={kept} /></div>
			</figure>
		</section>

		<section class="ns-step ns-step--b">
			<div class="ns-text">
				<h3 class="ns-display">Some things go even if you allow them</h3>
				<p>
					Scripts, <code>on*</code> handlers and <code>javascript:</code> URLs get removed even when
					your list says yes. The browser's own <code>setHTML()</code> works the same way.
				</p>
				<a class="ns-more" href="/engine/sanitizing">how to build a sanitizer →</a>
			</div>
			<figure class="ns-card">
				<figcaption class="ns-label"><span>even if you ask for it</span><span>ts</span></figcaption>
				<div class="og-body ns-code"><Region of={floor} /></div>
			</figure>
		</section>

		<section class="ns-turn">
			<div class="ns-turn__band"><Ground piece="foot" /></div>
			<p class="ns-turn__line ns-display">so can you trust it? and is it fast?</p>
		</section>

		<section class="ns-step ns-step--a">
			<div class="ns-text">
				<h3 class="ns-display">It reads HTML like a browser</h3>
				<p>
					A lot of attacks use broken HTML that a sanitizer reads one way and the browser reads
					another. neosanitize follows the same parsing rules browsers do, so both of them see the
					same thing.
				</p>
				<a class="ns-more" href="/reference/security">the security page →</a>
			</div>
			<figure class="ns-card">
				<figcaption class="ns-label"><span>tests</span><span>html5lib · fuzzer</span></figcaption>
				<dl class="ns-facts">
					<div>
						<dt class="ns-display">6946<small> / 6946</small></dt>
						<dd>html5lib tokenizer tests pass</dd>
					</div>
					<div>
						<dt class="ns-display">0<small> bypasses</small></dt>
						<dd>in 20,000+ inputs made to break it</dd>
					</div>
				</dl>
			</figure>
		</section>

		<section class="ns-step ns-step--b">
			<div class="ns-text">
				<h3 class="ns-display">And it's fast</h3>
				<p>
					Each number is the geomean over the same {three.scenarios.length} scenarios. Run them
					yourself with <code>pnpm bench:3way</code> and <code>pnpm bench:dompurify</code>.
				</p>
				<a class="ns-more" href="/reference/performance">all the numbers →</a>
			</div>
			<figure class="ns-card">
				<figcaption class="ns-label"><span>benchmarks</span><span>higher is better</span></figcaption>
				<dl class="ns-facts">
					<div>
						<dt class="ns-display">{x(three.summary.modern)}×</dt>
						<dd>faster than sanitize-html, in Node</dd>
					</div>
					<div>
						<dt class="ns-display">{x(purify.browser.summary.neosanitize)}×</dt>
						<dd>faster than DOMPurify, in Chromium</dd>
					</div>
					<div>
						<dt class="ns-display">{Math.round(purify.node.summary.neosanitize)}×</dt>
						<dd>faster than DOMPurify on jsdom, in Node</dd>
					</div>
					<div>
						<dt class="ns-display">~3<small> KB</small></dt>
						<dd>in the browser, min + brotli</dd>
					</div>
				</dl>
			</figure>
		</section>

		<section class="ns-turn ns-turn--quiet">
			<p class="ns-turn__line ns-display">already using sanitize-html?</p>
		</section>

		<section class="ns-step ns-step--a">
			<div class="ns-text">
				<h3 class="ns-display">Change one import</h3>
				<p>
					<code>neosanitize/legacy</code> takes the same options as sanitize-html and gives back the
					same output, byte for byte. It's about {x(three.summary.legacy)}× faster, and it has no
					dependencies.
				</p>
				<a class="ns-more" href="/drop-in/legacy">moving over →</a>
			</div>
			<figure class="ns-card">
				<figcaption class="ns-label"><span>before and after</span><span>ts</span></figcaption>
				<div class="og-body ns-code"><Region of={legacy} /></div>
			</figure>
		</section>

		<section class="ns-start">
			<h2 class="ns-display">Try it</h2>
			<div class="og-body ns-code ns-start__code"><Region of={install} /></div>
			<div class="ns-btns">
				<a class="ns-btn ns-btn--go" href="/guide/introduction">read the guide →</a>
				<a class="ns-btn" href="https://github.com/PuruVJ/neosanitize">github ↗</a>
			</div>
		</section>
	</div>
</div>

<style>
	/* the homepage has no sidebar: the blocks run edge to edge */
	:global(.og-shell:has(.ns-home) .og-cframe) {
		grid-template-columns: minmax(0, 1fr);
	}
	:global(.og-shell:has(.ns-home) .og-cside) {
		display: none;
	}

	.ns-hero {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: max(640px, calc(100svh - var(--og-cheader-h)));
		border-bottom: 1px solid var(--ns-rule);
		overflow: hidden;
	}
	/* the words on the left and the comment card on the right, together in the middle of the sky */
	.ns-hero__copy {
		position: relative;
		z-index: 1;
		flex: 1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		align-content: center;
		gap: 3rem;
		padding: 3rem 1.75rem 0;
	}
	.ns-hero__labels {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}
	.ns-hero__name {
		margin: 0;
		font-size: clamp(4.2rem, 11.5vw, 10.5rem);
		line-height: 0.86;
		letter-spacing: -0.045em;
	}
	.ns-hero__sub {
		margin: 0.9rem 0 0;
		font-size: clamp(1.7rem, 3.2vw, 2.6rem);
		line-height: 1.05;
		letter-spacing: -0.02em;
		color: var(--ns-clay-text);
	}
	.ns-hero__lede {
		max-width: 35rem;
		margin: 1.1rem 0 0;
		font-size: 1.2rem;
		line-height: 1.55;
		color: var(--ns-ink-2);
	}
	.ns-btns {
		display: flex;
		flex-wrap: wrap;
		margin-top: 1.6rem;
	}
	.ns-btn {
		padding: 0.6rem 1.1rem;
		border: 1px solid var(--ns-rule);
		background: var(--ns-paper);
		color: var(--ns-ink);
		font-weight: 500;
		text-decoration: none;
		transition: background 0.15s;
	}
	.ns-btn + .ns-btn {
		margin-left: -1px;
	}
	.ns-btn:hover {
		background: var(--ns-paper-2);
	}
	.ns-btn--go {
		background: var(--ns-clay);
		border-color: var(--ns-clay);
		color: var(--ns-paper);
	}
	.ns-btn--go:hover {
		background: var(--ns-clay-text);
	}
	/* the ground fills the bottom of the hero, edge to edge, and is cut at the sides on narrow
	   screens */
	.ns-hero {
		--ground-h: clamp(260px, 30vw, 440px);
	}
	.ns-hero__copy {
		padding-bottom: calc(var(--ground-h) * 0.62);
	}

	/* the loom stands on the right, on the ground. it's drawn taller than the hero, so
	   its threads run on up past the top edge, fading in as they come down (the fade is in the
	   picture) */
	.ns-core {
		/* where the ground's top is, from the bottom of the hero. the ground picture (1440×810, its
		   top about 502px down where the loom stands) is scaled to cover its box, so it grows with
		   whichever of the box's width or height needs more */
		--surface: max(100vw * 308 / 1440, (var(--ground-h) + 340px) * 308 / 810);
		position: absolute;
		right: 6%;
		bottom: calc(var(--surface) + 2px);
		height: min(860px, calc(116% - var(--surface) - 2px));
		aspect-ratio: 760 / 1100;
		pointer-events: none;
	}
	.ns-core :global(img) {
		vertical-align: bottom;
		width: 100%;
		height: 100%;
	}
	.ns-hero__art {
		position: absolute;
		inset: auto 0 0;
		height: calc(var(--ground-h) + 340px);
		overflow: hidden;
		pointer-events: none;
	}
	.ns-hero__art :global(img) {
		width: 100%;
		min-width: 900px;
		height: 100%;
		object-fit: cover;
		object-position: 70% 100%;
	}

	/* ---- below the hero: one comment's trip down the page, step by step ---- */
	.ns-sheet {
		position: relative;
		padding: 0 1.75rem 5rem;
		max-width: 84rem;
		margin: 0 auto;
	}
	/* the drip line: a thin dashed line of water running down the whole story */
	.ns-sheet::before {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		left: 50%;
		border-left: 1px dashed var(--ns-water);
		opacity: 0.45;
	}
	.ns-intro,
	.ns-start {
		position: relative;
		max-width: 36rem;
		margin: 0 auto;
		padding: 5.5rem 0 0;
		text-align: center;
		background: var(--ns-paper);
	}
	.ns-intro h2,
	.ns-start h2 {
		margin: 0.6rem 0 0;
		font-size: clamp(2.6rem, 5vw, 4.2rem);
		line-height: 0.95;
	}
	.ns-intro p {
		margin: 0.9rem 0 0;
		padding-bottom: 1rem;
		color: var(--ns-ink-2);
		font-size: 1.1rem;
	}
	.ns-start {
		padding-bottom: 1rem;
	}
	.ns-start__code {
		margin: 1.4rem auto 0;
		max-width: 22rem;
		text-align: left;
	}
	.ns-start .ns-btns {
		justify-content: center;
	}

	/* a step: words on one side of the line, the card on the other, a little lower */
	.ns-step {
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		column-gap: 1.5rem;
		padding-top: 4.5rem;
	}
	.ns-text {
		position: relative;
		grid-row: 1;
		align-self: start;
		padding: 0.25rem 0 1rem;
		background: var(--ns-paper);
	}
	.ns-card {
		grid-row: 1;
		align-self: start;
		margin: 3rem 0 0;
		min-width: 0;
		position: relative;
		border: 1px solid var(--ns-rule);
		background: var(--ns-paper);
	}
	/* each card sits on a slab of the ground, like a core sample pulled out of it */
	.ns-card::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset: 14px -14px -14px 14px;
		border: 1px solid var(--ns-rule);
		background: var(--soil) center / cover var(--ns-paper-2);
	}
	.ns-home {
		--soil: var(--soil-light);
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .ns-home {
			--soil: var(--soil-dark);
		}
	}
	:global(:root[data-theme='dark']) .ns-home {
		--soil: var(--soil-dark);
	}
	.ns-step--a .ns-text {
		grid-column: 1 / 6;
	}
	.ns-step--a .ns-card {
		grid-column: 7 / 13;
	}
	.ns-step--b .ns-text {
		grid-column: 8 / 13;
	}
	.ns-step--b .ns-card {
		grid-column: 1 / 7;
	}
	.ns-text h3 {
		margin: 0.55rem 0 0;
		font-size: clamp(2rem, 3.4vw, 3rem);
		line-height: 0.95;
		letter-spacing: -0.02em;
	}
	.ns-text p {
		margin: 0.9rem 0 0;
		color: var(--ns-ink-2);
		max-width: 30rem;
	}
	.ns-text p :global(code) {
		font-family: var(--ns-mono);
		font-size: 0.86em;
		padding: 0.05em 0.3em;
		border: 1px solid var(--ns-hair);
		background: var(--ns-paper-2);
	}
	.ns-text p a {
		color: inherit;
		text-decoration-color: var(--og-accent-line);
		text-underline-offset: 3px;
	}
	.ns-card figcaption {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.6rem 1rem;
		border-bottom: 1px solid var(--ns-hair);
	}
	/* inside a card the code needs no frame of its own */
	.ns-card .ns-code :global(pre) {
		border: 0;
		background: transparent !important;
	}
	/* no copy toolbar on this page, so the code drops the room it keeps for one */
	.ns-code :global(pre) {
		margin: 0;
		padding: 1rem 1.25rem !important;
		font-size: 0.84rem;
	}
	.ns-card .ns-code {
		overflow-x: auto;
	}

	.ns-facts {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		margin: 0;
	}
	.ns-facts div {
		padding: 1.1rem 1rem 1.2rem;
		border-bottom: 1px solid var(--ns-hair);
	}
	.ns-facts div:nth-child(odd) {
		border-right: 1px solid var(--ns-hair);
	}
	.ns-facts div:nth-last-child(-n + 2) {
		border-bottom: 0;
	}
	.ns-facts dt {
		font-size: clamp(2.6rem, 4.4vw, 3.8rem);
		line-height: 0.9;
		letter-spacing: -0.03em;
	}
	.ns-facts dt small {
		font-size: 0.4em;
		color: var(--ns-clay-text);
	}
	.ns-facts dd {
		margin: 0.5rem 0 0;
		color: var(--ns-ink-2);
		font-size: 0.92rem;
	}

	/* a turn in the story: one line, set on a strip of the ground */
	.ns-turn {
		position: relative;
		display: grid;
		place-items: center;
		margin: 7rem -1.75rem 0;
		padding: 2.2rem 1.75rem;
	}
	.ns-turn__band {
		position: absolute;
		inset: 0;
		overflow: hidden;
		border-block: 1px solid var(--ns-rule);
		pointer-events: none;
	}
	.ns-turn__band :global(img) {
		width: 100%;
		min-width: 900px;
		height: 100%;
		object-fit: cover;
	}
	.ns-turn__line {
		position: relative;
		margin: 0;
		padding: 0.9rem 1.5rem;
		border: 1px solid var(--ns-rule);
		background: var(--ns-paper);
		font-size: clamp(2rem, 4.4vw, 3.6rem);
		line-height: 0.95;
		text-align: center;
		text-transform: lowercase;
	}
	.ns-turn--quiet {
		padding-block: 0;
	}
	.ns-turn--quiet .ns-turn__line {
		box-shadow: 10px 10px 0 var(--ns-paper-2);
	}

	.ns-more {
		display: inline-block;
		margin-top: 1.1rem;
		font-family: var(--ns-mono);
		font-size: 0.82rem;
		color: var(--ns-ink);
		text-decoration: underline;
		text-decoration-color: var(--ns-hair);
		text-underline-offset: 5px;
	}
	.ns-more:hover {
		color: var(--ns-clay-text);
		text-decoration-color: var(--ns-clay);
	}

	@media (max-width: 1000px) {
		.ns-hero__copy {
			grid-template-columns: minmax(0, 1fr);
			gap: 2.5rem;
			padding-top: 2rem;
		}
		.ns-core {
			display: none;
		}
	}
	@media (max-width: 900px) {
		.ns-sheet::before {
			left: 1.75rem;
		}
		.ns-step {
			display: block;
			padding-top: 4rem;
			padding-left: 1.5rem;
		}
		.ns-card {
			margin-top: 1.4rem;
		}
		.ns-intro,
		.ns-start {
			text-align: left;
			padding-left: 1.5rem;
		}
		.ns-start .ns-btns {
			justify-content: flex-start;
		}
		.ns-start__code {
			margin-left: 0;
		}
	}
	@media (max-width: 640px) {
		.ns-hero__copy {
			padding: 1.5rem 1.25rem calc(var(--ground-h) * 0.7);
		}
		.ns-hero__labels span:last-child {
			display: none;
		}
		.ns-sheet {
			padding-inline: 1.25rem;
		}
		.ns-sheet::before {
			left: 1.25rem;
		}
		.ns-turn {
			margin-inline: -1.25rem;
		}
		.ns-card::before {
			inset: 8px -8px -8px 8px;
		}
		.ns-facts {
			grid-template-columns: minmax(0, 1fr);
		}
		.ns-facts div:nth-child(odd) {
			border-right: 0;
		}
		.ns-facts div:nth-last-child(2) {
			border-bottom: 1px solid var(--ns-hair);
		}
		.ns-btn {
			padding: 0.55rem 0.85rem;
			font-size: 0.95rem;
		}
	}
</style>
