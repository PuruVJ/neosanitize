/**
 * Draws the site's one picture and bakes it to WebP in src/lib/art/ (committed: the site build never
 * runs this). It's a slice of ground: rain falls on the right, soaks down through soil, sand, gravel
 * and clay, and comes out as clean water in a spring at the bottom right. That's what the library
 * does to HTML, so it's the picture.
 *
 * Every piece is drawn as raised lines lit from the upper left, the same trick ogygia's sea uses.
 * It's drawn as SVG from a seeded random source, so a rerun gives the same files, then turned into
 * pictures, because live SVG lighting filters are slow to paint on a phone. Rerun after a change:
 *
 *   pnpm --filter neosanitize-docs art
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

const out = new URL('../src/lib/art/', import.meta.url);
const f1 = (n) => +n.toFixed(1);

function rng(seed) {
	return () => {
		seed |= 0;
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Raised lines: a line's alpha is its height, a fibre grain runs along it, and only the lines show. */
function relief(id, tone, scale) {
	return `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".006 .55" numOctaves="2" seed="${id.length * 7}" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .22 0 0 0 0" result="na"/>
<feGaussianBlur in="SourceAlpha" stdDeviation=".35" result="b"/>
<feComposite in="b" in2="na" operator="arithmetic" k2="1" k3=".6" result="h"/>
<feDiffuseLighting in="h" surfaceScale="${scale}" lighting-color="#fff" result="L"><feDistantLight azimuth="235" elevation="42"/></feDiffuseLighting>
<feSpecularLighting in="h" surfaceScale="${scale}" specularConstant=".45" specularExponent="26" lighting-color="#fff" result="S"><feDistantLight azimuth="235" elevation="55"/></feSpecularLighting>
<feFlood flood-color="${tone}" result="t"/>
<feComposite in="t" in2="L" operator="arithmetic" k1=".7" k2=".45" result="c"/>
<feComposite in="S" in2="c" operator="arithmetic" k2=".35" k3="1" result="o"/>
<feComposite in="o" in2="SourceAlpha" operator="in"/>
</filter>`;
}

const svg = (w, h, tones, body) =>
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs>${Object.entries(tones)
		.map(([k, c]) => relief(`f-${k}`, c, k === 'rain' ? 2.4 : 3.2))
		.join('')}</defs>${body}</svg>`;
const group = (tone, body) =>
	`<g filter="url(#f-${tone})" stroke="#000" fill="none" stroke-linecap="round">${body}</g>`;
const line = (pts) => (pts.length < 2 ? '' : 'M' + pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L'));

// the two looks: the same ground, lit for paper and for night
const LOOKS = {
	light: {
		rain: '#a9a7a0',
		soil: '#6b4a35',
		root: '#8a6a50',
		sand: '#d8bd90',
		peb: '#aaa296',
		clay: '#b4532a',
		rock: '#8f8a82',
		water: '#4b93b4',
		rim: '#4a4844',
	},
	dark: {
		rain: '#7d7b74',
		soil: '#5c4130',
		root: '#6e5442',
		sand: '#927b57',
		peb: '#6c665d',
		clay: '#9e4b28',
		rock: '#56534e',
		water: '#3a85aa',
		rim: '#8a877f',
	},
};

/**
 * The ground. `W`×`H` is the drawing; `top` is where the surface sits on the left; `rain` is how
 * much sky to draw above it; `thin` squeezes the layers for the footer band.
 */
function ground({ W, H, top, rainH, seed, thin = 1, pool = true }) {
	const r = rng(seed);
	// the surface: a slow roll that dips toward the right, where the water goes
	const surf = (x) => top + 22 * Math.sin(x / 260) + 12 * Math.sin(x / 97 + 1) + (x / W) * 18;
	const parts = {};
	const add = (k, s) => (parts[k] = (parts[k] ?? '') + s);

	// rain: slanted drops across the sky. on the left they only fall low, under the homepage text;
	// on the right they fill the sky. drops high up are fainter, and some splash on the soil
	if (rainH) {
		const n = Math.round(W * rainH / 2300);
		for (let i = 0; i < n; i++) {
			const x = r() * (W + 60);
			const y = top - rainH + r() * (rainH - 26);
			// how high the rain reaches here: low on the left, rising to the full sky past the middle
			const t = Math.min(1, Math.max(0, (x - W * 0.3) / (W * 0.25)));
			const sky = 130 + (rainH - 130) * t * t * (3 - 2 * t);
			if (y < top - sky) continue;
			const l = 7 + r() * 13;
			const o = f1(0.35 + 0.65 * Math.min(1, (y - (top - rainH)) / (rainH * 0.6)));
			add('rain', `<path d="M${f1(x)} ${f1(y)}l${f1(-l * 0.22)} ${f1(l)}" stroke-width="${f1(2 + r() * 1.4)}" opacity="${o}"/>`);
		}
		for (let i = 0; i < W / 22; i++) {
			const x = r() * W;
			const y = surf(x) - 5;
			add('rain', `<path d="M${f1(x - 5)} ${f1(y)}q5 -7 10 0" stroke-width="1.8"/>`);
		}
	}

	// the spring's basin: an oval of clean water sitting in the clay at the far right
	const lens = { cx: W * 0.86, rx: W * 0.13, ry: 25 * thin };
	lens.cy = surf(lens.cx) + 172 * thin;
	const inLens = (x, y) => pool && ((x - lens.cx) / lens.rx) ** 2 + ((y - lens.cy) / lens.ry) ** 2 < 1;

	// a band of lines that follows the surface, from depth a to depth z. the lines in one band keep
	// the same roll so they never cross; a line breaks where it would run through the spring
	const band = (k, a, z, gap, width, wob = 2, dash = '') => {
		const phase = r() * 9;
		for (let d = a * thin; d < z * thin; d += gap) {
			let pts = [];
			const flush = () => {
				if (pts.length > 1) add(k, `<path d="${line(pts)}" stroke-width="${f1(width)}"${dash ? ` stroke-dasharray="${dash}" stroke-dashoffset="${f1(r() * 200)}"` : ''}/>`);
				pts = [];
			};
			const jit = (r() - 0.5) * 0.8;
			for (let x = -10; x <= W + 10; x += 12) {
				const y = surf(x) + d + wob * Math.sin(x / 53 + phase + jit) + (r() - 0.5) * 0.9;
				if (inLens(x, y)) flush();
				else pts.push([x, y]);
			}
			flush();
		}
	};

	band('soil', 0, 34, 6.4, 3.4);
	// roots hanging out of the topsoil
	for (let i = 0; i < 40; i++) {
		const x = r() * W;
		const y = surf(x) + 6;
		const l = (14 + r() * 26) * thin;
		const bend = (r() - 0.5) * 14;
		add('root', `<path d="M${f1(x)} ${f1(y)}q${f1(bend)} ${f1(l / 2)} ${f1(bend / 3)} ${f1(l)}" stroke-width="${f1(1.4 + r())}"/>`);
	}
	band('sand', 36, 80, 4.6, 2.2, 2, '1.5 6');
	// gravel: small stones as carved rings, packed in a band
	for (let i = 0; i < W / 4.2; i++) {
		const x = r() * W;
		const rx = (4 + r() * 9) * Math.min(1, thin + 0.2);
		const ry = rx * (0.5 + r() * 0.25);
		const y = surf(x) + (84 + r() * 46) * thin;
		for (let k = rx; k > 1.6; k -= 3) {
			add('peb', `<ellipse cx="${f1(x)}" cy="${f1(y + (rx - k) * 0.18)}" rx="${f1(k)}" ry="${f1((k * ry) / rx)}" stroke-width="1.8"/>`);
		}
	}
	band('clay', 136, 214, 7.2, 3.8, 3);
	band('rock', 220, 420, 10, 5, 2, '70 9 34 8 110 10');

	// the spring: still water filling the basin, and rings where a drip lands
	if (pool) {
		for (let y = lens.cy - lens.ry + 4; y < lens.cy + lens.ry - 2; y += 6.5 * Math.max(thin, 0.6)) {
			const half = lens.rx * Math.sqrt(1 - ((y - lens.cy) / lens.ry) ** 2) - 6;
			const pts = [];
			for (let x = lens.cx - half; x <= lens.cx + half; x += 8) pts.push([x, y + 1.1 * Math.sin(x / 15 + y)]);
			add('water', `<path d="${line(pts)}" stroke-width="2.6"/>`);
		}
		for (let k = 5; k < 34; k += 7) {
			add('water', `<ellipse cx="${f1(lens.cx + 30)}" cy="${f1(lens.cy - 2)}" rx="${k}" ry="${f1(k * 0.24)}" stroke-width="1.5"/>`);
		}
	}

	return { H, W, parts };
}

/**
 * The loom: tangled threads come down from above the page, the comb lets each one through in its
 * place, and below it they're woven into a clean cloth with a paisley in it, the way a Kashmiri
 * kani shawl follows its pattern script. Bits that don't fit drop off to the side. The threads are
 * drawn long so they run up off the top of the hero; the page fades them in.
 */
function loom({ W, H, seed }) {
	const r = rng(seed);
	const parts = {};
	const add = (k, s) => (parts[k] = (parts[k] ?? '') + s);
	const postL = W * 0.2;
	const postR = W * 0.8;
	const comb = H * 0.5;
	const clothTop = comb + 34;
	const clothBot = H * 0.86;
	const beam = clothBot + 18;
	const n = 76;
	const x0 = postL + 30;
	const step = (postR - 30 - x0) / (n - 1);
	const warpX = (i) => x0 + i * step;
	const threadTone = (i) => ['clay', 'sand', 'water', 'clay', 'soil', 'rock', 'sand'][i % 7];

	// the threads from above: they start loose and crossing, and straighten as they reach the comb
	for (let i = 0; i < n; i++) {
		const ex = warpX(i);
		const sx = W * 0.5 + (r() - 0.5) * W * 1.1;
		const ph = r() * 9;
		const f = 2 + r() * 3;
		const amp = 40 + r() * 70;
		const pts = [];
		for (let y = -10; y <= comb; y += 8) {
			const t = (y + 10) / (comb + 10);
			const e = t * t * (3 - 2 * t);
			const loose = (1 - t) ** 1.6;
			pts.push([sx + (ex - sx) * e + amp * loose * Math.sin(t * f * Math.PI + ph), y]);
		}
		add(`${threadTone(i)}-thread`, `<path d="${line(pts)}" stroke-width="${f1(1.6 + r() * 0.7)}"/>`);
	}
	// knots in the tangle
	for (let i = 0; i < 9; i++) {
		const x = W * 0.25 + r() * W * 0.5;
		const y = comb * (0.2 + r() * 0.5);
		const k0 = 5 + r() * 6;
		for (let k = k0; k > 1.5; k -= 2.6) add('rock-thread', `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(k)}" ry="${f1(k * 0.8)}" stroke-width="1.8"/>`);
	}

	// the posts and the comb
	const post = (x) => {
		let s = `<path d="M${f1(x - 11)} ${f1(comb - 46)}L${f1(x - 11)} ${H - 18}M${f1(x + 11)} ${f1(comb - 46)}L${f1(x + 11)} ${H - 18}" stroke-width="3.4"/>`;
		s += `<ellipse cx="${f1(x)}" cy="${f1(comb - 52)}" rx="13" ry="8" stroke-width="3"/>`;
		// a stone block under each post, so the loom stands on the ground rather than in it
		s += `<path d="M${f1(x - 24)} ${H - 18}L${f1(x + 24)} ${H - 18}L${f1(x + 28)} ${H - 4}L${f1(x - 28)} ${H - 4}Z" stroke-width="3"/>`;
		return s;
	};
	add('rim', post(postL) + post(postR));
	for (const x of [postL, postR]) {
		for (let g = -6; g <= 6; g += 4) {
			const pts = [];
			for (let y = comb - 40; y < H - 22; y += 10) pts.push([x + g + 1.2 * Math.sin(y / 23 + g), y]);
			add('soil-wood', `<path d="${line(pts)}" stroke-width="1.6"/>`);
		}
	}
	add('rim', `<path d="M${f1(postL + 11)} ${f1(comb)}L${f1(postR - 11)} ${f1(comb)}M${f1(postL + 11)} ${f1(comb + 22)}L${f1(postR - 11)} ${f1(comb + 22)}" stroke-width="3.2"/>`);
	for (let i = 0; i <= n; i++) {
		const x = warpX(i) - step / 2;
		add('rock-comb', `<path d="M${f1(x)} ${f1(comb + 3)}L${f1(x)} ${f1(comb + 19)}" stroke-width="1.6"/>`);
	}

	// the cloth: warp threads straight down, weft over and under them. the weft's colour follows the
	// pattern: a paisley in rings, and a chain border top and bottom
	for (let i = 0; i < n; i++) {
		add(`${threadTone(i)}-warp`, `<path d="M${f1(warpX(i))} ${f1(comb + 22)}L${f1(warpX(i))} ${f1(beam)}" stroke-width="1.6"/>`);
	}
	const cx = (postL + postR) / 2;
	const cy = (clothTop + clothBot) / 2 + 8;
	const k = (clothBot - clothTop) / 160;
	// the paisley as a polygon, so a point can be tested against it
	const boteh = (() => {
		const segs = [
			[[0, 60], [-48, 60], [-55, 5], [-22, -22]],
			[[-22, -22], [2, -42], [30, -48], [22, -82]],
			[[22, -82], [48, -62], [52, -18], [42, 12]],
			[[42, 12], [32, 45], [20, 60], [0, 60]],
		];
		const pts = [];
		for (const [a, b, c, d] of segs)
			for (let t = 0; t < 1; t += 0.05) {
				const u = 1 - t;
				pts.push([
					u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
					u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
				]);
			}
		return pts;
	})();
	const inPoly = (x, y, s) => {
		let c = false;
		for (let i = 0, j = boteh.length - 1; i < boteh.length; j = i++) {
			const [xi, yi] = [cx + boteh[i][0] * s, cy + boteh[i][1] * s];
			const [xj, yj] = [cx + boteh[j][0] * s, cy + boteh[j][1] * s];
			if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
		}
		return c;
	};
	const ringTones = ['clay', 'sand', 'water', 'clay', 'soil'];
	const toneAt = (x, y) => {
		for (let ring = ringTones.length - 1; ring >= 0; ring--) {
			if (inPoly(x, y, k * (1 - ring * 0.17))) return ringTones[ring];
		}
		const edge = Math.min(y - clothTop, clothBot - y);
		if (edge < 26) {
			const m = Math.abs(((x - x0) % 26) - 13) + Math.abs(edge - 13);
			return m < 7 ? 'clay' : m < 10 ? 'sand' : 'soil';
		}
		return 'sand';
	};
	let row = 0;
	for (let y = clothTop; y < clothBot; y += 3.8, row++) {
		for (let i = row % 2; i < n - 1; i += 2) {
			const x = warpX(i) + step / 2;
			add(`${toneAt(x, y)}-weft`, `<path d="M${f1(warpX(i) + 0.6)} ${f1(y)}L${f1(warpX(i + 1) - 0.6)} ${f1(y)}" stroke-width="2.6"/>`);
		}
	}

	// the cloth beam: the finished cloth wound on a roll at the bottom
	add('rim', `<path d="M${f1(postL + 11)} ${f1(beam)}L${f1(postR - 11)} ${f1(beam)}M${f1(postL + 11)} ${f1(beam + 28)}L${f1(postR - 11)} ${f1(beam + 28)}" stroke-width="3.2"/>`);
	for (let y = beam + 5; y < beam + 26; y += 4.5) {
		add('sand-roll', `<path d="M${f1(postL + 14)} ${f1(y)}L${f1(postR - 14)} ${f1(y)}" stroke-width="2.2"/>`);
	}

	// what didn't fit: short broken ends dropping off past the right post, and a little heap
	for (let i = 0; i < 9; i++) {
		const x = postR + 24 + r() * W * 0.14;
		const y = comb + 10 + i * ((H - comb - 40) / 9) + r() * 10;
		const l = 10 + r() * 8;
		add(['clay', 'rock'][i % 2] + '-bit', `<path d="M${f1(x)} ${f1(y)}q${f1(l * 0.5)} ${f1(-l * 0.4)} ${f1(l)} 0t${f1(l * 0.4)} ${f1(l * 0.5)}" stroke-width="2"/>`);
	}
	return { W, H, parts, fade: [0.04, 0.36] };
}

async function bake(name, piece, widths, quality = 70) {
	for (const [look, tones] of Object.entries(LOOKS)) {
		const tone = (k) => tones[k.split('-')[0]];
		const used = Object.fromEntries(Object.keys(piece.parts).map((k) => [k, tone(k)]));
		let body = '';
		for (const [k, part] of Object.entries(piece.parts)) body += group(k, part);
		// a piece that fades in from the top has the fade baked in, so the page needs no mask
		if (piece.fade)
			body = `<defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="${piece.H}" gradientUnits="userSpaceOnUse"><stop offset="${piece.fade[0]}" stop-color="#fff" stop-opacity="0"/><stop offset="${piece.fade[1]}" stop-color="#fff"/></linearGradient><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${piece.W}" height="${piece.H}"><rect width="${piece.W}" height="${piece.H}" fill="url(#fade)"/></mask></defs><g mask="url(#m)">${body}</g>`;
		const src = svg(piece.W, piece.H, used, body);
		for (const w of widths) {
			const png = new Resvg(src, { fitTo: { mode: 'width', value: w } }).render().asPng();
			const webp = await sharp(png).webp({ quality, alphaQuality: 85, effort: 6 }).toBuffer();
			const file = `${name}-${look}-${w}.webp`;
			await writeFile(new URL(file, out), webp);
			console.log(`${file.padEnd(28)} ${(webp.length / 1024).toFixed(1)} KB`);
		}
	}
}

await mkdir(out, { recursive: true });
// the homepage: the ground down to the bedrock, under an empty sky
await bake('hero', ground({ W: 1440, H: 810, top: 510, rainH: 0, seed: 7 }), [1440, 2880]);
// the loom that stands on the right of the homepage hero
await bake('loom', loom({ W: 760, H: 1100, seed: 3 }), [560, 960], 60);
// the foot of every other page: the same ground, squeezed into a band
await bake('foot', ground({ W: 1440, H: 120, top: 14, rainH: 0, seed: 11, thin: 0.42 }), [1440, 2880]);
