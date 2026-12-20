<script lang="ts">
	import { Region } from 'ogygia';
	// the copy buttons on the code blocks, as on every doc page
	import { CodeChrome } from '@ogygia/content' with { wake: 'load' };
	import Ground from '$lib/Ground.svelte';
	import pkg from '../../../packages/neosanitize/package.json';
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

<div class="ns-home">
	<section class="ns-hero">
		<div class="ns-hero__copy">
			<div class="ns-hero__labels ns-label">
				<span>v{pkg.version} · zero dependencies</span>
				<span>an html sanitizer</span>
			</div>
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
		<div class="ns-hero__art"><Ground piece="hero" eager /></div>
	</section>

	<section class="ns-row ns-row--3" aria-label="At a glance">
		<div class="ns-block">
			<div class="ns-block__label ns-label"><span>install</span><span>npm · pnpm · bun</span></div>
			<div class="og-body ns-code"><Region of={install} /></div>
			<p>It works on the server and in the browser. It has no dependencies, so nothing else comes with it.</p>
		</div>
		<div class="ns-block">
			<div class="ns-block__label ns-label"><span>speed</span><span>pnpm bench:3way</span></div>
			<div class="ns-big ns-display">{x(three.summary.modern)}×<small> faster</small></div>
			<p>
				than sanitize-html. That's the geomean over {three.scenarios.length} scenarios in Node, and it
				parses every one of them the way a browser would.
			</p>
		</div>
		<div class="ns-block">
			<div class="ns-block__label ns-label"><span>size</span><span>min + brotli</span></div>
			<div class="ns-big ns-display">~3<small> KB</small></div>
			<p>
				in the browser, because there it uses the browser's own HTML parser. In Node it brings its
				own parser, and then it's about 23 KB.
			</p>
		</div>
	</section>

	<section class="ns-row ns-row--3" aria-label="What it does">
		<div class="ns-block">
			<div class="ns-block__label ns-label"><span>your code</span><span>neosanitize/presets</span></div>
			<div class="og-body ns-code"><Region of={policy} /></div>
			<p>
				<code>ugc</code> is a preset for comments and posts. You can add tags to it or take some
				away.
			</p>
		</div>
		<div class="ns-block">
			<div class="ns-block__label ns-label"><span>in</span><span>what someone sent you</span></div>
			<div class="og-body ns-code"><Region of={dirty} /></div>
			<p>A comment with three ways to run someone else's script.</p>
		</div>
		<div class="ns-block">
			<div class="ns-block__label ns-label"><span>out</span><span>what you keep</span></div>
			<div class="og-body ns-code"><Region of={kept} /></div>
			<p>
				The <code>onerror</code>, the script and the <code>javascript:</code> link are gone. It can
				also <a href="/engine/sanitizing#report-mode">tell you what it removed and why</a>.
			</p>
		</div>
	</section>

	<section class="ns-row ns-row--2" aria-label="Two engines">
		<div class="ns-block">
			<div class="ns-block__label ns-label"><span>the main engine</span><span>neosanitize</span></div>
			<h2 class="ns-block__title ns-display">It removes what you didn't allow</h2>
			<p>
				You list the tags and attributes you want, and it removes the rest. A few things it removes
				even when they're on your list, like scripts, <code>on*</code> handlers and
				<code>javascript:</code> URLs. The browser's own <code>setHTML()</code> does the same.
			</p>
			<div class="og-body ns-code ns-code--gap"><Region of={floor} /></div>
			<a class="ns-more" href="/engine/sanitizing">how to build a sanitizer →</a>
		</div>
		<div class="ns-block">
			<div class="ns-block__label ns-label"><span>the drop-in</span><span>neosanitize/legacy</span></div>
			<h2 class="ns-block__title ns-display">Already using sanitize-html?</h2>
			<p>
				Then you only need to change the import. <code>neosanitize/legacy</code> takes the same
				options and gives back the same output, byte for byte. It's about
				{x(three.summary.legacy)}× faster too.
			</p>
			<div class="og-body ns-code ns-code--gap"><Region of={legacy} /></div>
			<a class="ns-more" href="/drop-in/legacy">moving over →</a>
		</div>
	</section>

	<section class="ns-row ns-row--3" aria-label="How we know">
		<div class="ns-block">
			<div class="ns-block__label ns-label"><span>parsing</span><span>html5lib tests</span></div>
			<div class="ns-big ns-display">6946<small> / 6946</small></div>
			<p>
				of html5lib's tokenizer tests pass. Those tests check that broken, messy HTML gets read the
				way the HTML spec says browsers read it.
			</p>
			<a class="ns-more" href="/parsing/whatwg-parser">the parser →</a>
		</div>
		<div class="ns-block">
			<div class="ns-block__label ns-label"><span>attacks</span><span>fuzzed</span></div>
			<div class="ns-big ns-display">0<small> bypasses</small></div>
			<p>
				in 20,000+ inputs made to break it. The fuzzer also parses the output a second time, to
				check nothing dangerous shows up then.
			</p>
			<a class="ns-more" href="/reference/security">the security model →</a>
		</div>
		<div class="ns-block">
			<div class="ns-block__label ns-label"><span>vs dompurify</span><span>pnpm bench:dompurify</span></div>
			<div class="ns-big ns-display">{x(purify.browser.summary.neosanitize)}×<small> in chromium</small></div>
			<p>
				faster than DOMPurify with the same allow-list (geomean). In Node, where DOMPurify has to
				run on jsdom, it's {Math.round(purify.node.summary.neosanitize)}× faster.
			</p>
			<a class="ns-more" href="/reference/performance">all the numbers →</a>
		</div>
	</section>

	<CodeChrome />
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
	.ns-hero__copy {
		position: relative;
		z-index: 1;
		padding: 1.75rem 1.75rem 0;
	}
	.ns-hero__labels {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}
	.ns-hero__name {
		margin: clamp(2rem, 6vh, 4.5rem) 0 0;
		font-size: clamp(4.2rem, 14.4vw, 12rem);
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
	   screens. the rain above it runs up behind the text and fades out toward the top */
	.ns-hero {
		--ground-h: clamp(260px, 30vw, 440px);
	}
	.ns-hero__copy {
		padding-bottom: calc(var(--ground-h) + 1rem);
	}
	.ns-hero__art {
		position: absolute;
		inset: auto 0 0;
		height: calc(var(--ground-h) + 340px);
		overflow: hidden;
		pointer-events: none;
		mask-image: linear-gradient(to bottom, transparent, #000 45%);
	}
	.ns-hero__art :global(img) {
		width: 100%;
		min-width: 900px;
		height: 100%;
		object-fit: cover;
		object-position: 70% 100%;
	}

	.ns-row {
		display: grid;
		border-bottom: 1px solid var(--ns-rule);
	}
	.ns-row--3 {
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}
	.ns-row--2 {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.ns-block {
		display: flex;
		flex-direction: column;
		padding: 1.4rem 1.75rem 1.9rem;
		min-width: 0;
	}
	.ns-block + .ns-block {
		border-left: 1px solid var(--ns-rule);
	}
	.ns-block__label {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 1.1rem;
	}
	.ns-block p {
		margin: 0.9rem 0 0;
		color: var(--ns-ink-2);
		max-width: 34rem;
	}
	.ns-block p :global(code) {
		font-family: var(--ns-mono);
		font-size: 0.86em;
		padding: 0.05em 0.3em;
		border: 1px solid var(--ns-hair);
		background: var(--ns-paper-2);
	}
	.ns-block p a {
		color: inherit;
		text-decoration-color: var(--og-accent-line);
		text-underline-offset: 3px;
	}
	.ns-block__title {
		margin: 0;
		font-size: clamp(2rem, 3.2vw, 2.9rem);
		line-height: 0.95;
	}
	.ns-big {
		font-size: clamp(4rem, 7.5vw, 6.5rem);
		line-height: 0.9;
		letter-spacing: -0.04em;
	}
	.ns-big small {
		font-size: 0.32em;
		letter-spacing: -0.01em;
		color: var(--ns-clay-text);
	}
	.ns-code :global(pre) {
		margin: 0;
		font-size: 0.82rem;
	}
	.ns-code + p {
		margin-top: 1rem;
	}
	.ns-code--gap {
		margin-top: 1.1rem;
	}
	.ns-more {
		margin-top: auto;
		padding-top: 1.1rem;
		align-self: flex-start;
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
		.ns-row--3,
		.ns-row--2 {
			grid-template-columns: minmax(0, 1fr);
		}
		.ns-block + .ns-block {
			border-left: 0;
			border-top: 1px solid var(--ns-rule);
		}
	}
	@media (max-width: 640px) {
		.ns-hero__copy {
			padding: 1.25rem 1.25rem calc(var(--ground-h) + 1rem);
		}
		.ns-hero__labels span:last-child {
			display: none;
		}
		.ns-block {
			padding: 1.2rem 1.25rem 1.6rem;
		}
		.ns-btn {
			padding: 0.55rem 0.85rem;
			font-size: 0.95rem;
		}
	}
</style>
