<script lang="ts">
	/**
	 * The site's one picture: a slice of ground, baked by scripts/strata-art.mjs. Both looks are in
	 * the page and CSS shows the one that matches the theme, so a theme switch needs no script.
	 * `hero` is the homepage's big piece, `foot` is the band at the bottom of every page.
	 */
	import heroLight1 from './art/hero-light-1440.webp?url';
	import heroLight2 from './art/hero-light-2880.webp?url';
	import heroDark1 from './art/hero-dark-1440.webp?url';
	import heroDark2 from './art/hero-dark-2880.webp?url';
	import footLight1 from './art/foot-light-1440.webp?url';
	import footLight2 from './art/foot-light-2880.webp?url';
	import footDark1 from './art/foot-dark-1440.webp?url';
	import footDark2 from './art/foot-dark-2880.webp?url';

	// both looks are lazy, even the hero's: a lazy image that's hidden never loads, so only the
	// look you see gets fetched. `eager` only raises the priority of the one that shows.
	let { piece, eager = false }: { piece: 'hero' | 'foot'; eager?: boolean } = $props();

	const files = {
		hero: { light: [heroLight1, heroLight2], dark: [heroDark1, heroDark2], h: 470 },
		foot: { light: [footLight1, footLight2], dark: [footDark1, footDark2], h: 120 },
	};
	const art = $derived(files[piece]);
</script>

{#each ['light', 'dark'] as const as look (look)}
	<img
		class="ns-art-{look}"
		src={art[look][0]}
		srcset="{art[look][0]} 1x, {art[look][1]} 2x"
		width="1440"
		height={art.h}
		alt=""
		aria-hidden="true"
		loading="lazy"
		fetchpriority={eager ? 'high' : undefined}
		decoding="async"
	/>
{/each}
