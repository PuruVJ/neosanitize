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
 * The core: a cylinder of the same ground, pulled out of it like a drill core. Drops go in at the
 * top, pass down through soil, sand, gravel, clay and rock, and clean water drips out the bottom.
 * It stands on the right of the homepage hero.
 */
function core({ W, H, seed }) {
	const r = rng(seed);
	const parts = {};
	const add = (k, s) => (parts[k] = (parts[k] ?? '') + s);
	const cx = W / 2;
	const rx = W * 0.34;
	const ry = rx * 0.24;
	const top = H * 0.2;
	const bot = H * 0.84;
	const len = bot - top;
	// the front face bows down like the side of a can
	const bow = (x) => ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
	const clip = `M${f1(cx - rx)} ${f1(top)}L${f1(cx - rx)} ${f1(bot)}A${f1(rx)} ${f1(ry)} 0 0 0 ${f1(cx + rx)} ${f1(bot)}L${f1(cx + rx)} ${f1(top)}A${f1(rx)} ${f1(ry)} 0 0 1 ${f1(cx - rx)} ${f1(top)}Z`;

	// a band of curved lines across the front, from a to z of the way down
	const band = (k, a, z, gap, width, dash = '') => {
		const phase = r() * 9;
		for (let d = top + len * a; d < top + len * z; d += gap) {
			const pts = [];
			for (let x = cx - rx - 4; x <= cx + rx + 4; x += 6) {
				pts.push([x, d + bow(x) + 1.6 * Math.sin(x / 31 + phase + d / 40) + (r() - 0.5) * 0.7]);
			}
			add(k, `<path d="${line(pts)}" stroke-width="${f1(width)}"${dash ? ` stroke-dasharray="${dash}" stroke-dashoffset="${f1(r() * 200)}"` : ''}/>`);
		}
	};
	band('soil', 0.02, 0.14, 6, 3.2);
	band('sand', 0.16, 0.31, 4.6, 2.2, '1.5 6');
	// gravel: rings packed in their band, squashed onto the curve
	for (let i = 0; i < 90; i++) {
		const x = cx - rx + r() * rx * 2;
		const y = top + len * (0.34 + r() * 0.13) + bow(x);
		const k0 = 4 + r() * 8;
		for (let k = k0; k > 1.6; k -= 3) {
			add('peb', `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(k)}" ry="${f1(k * 0.6)}" stroke-width="1.8"/>`);
		}
	}
	band('clay', 0.5, 0.66, 7, 3.6);
	band('rock', 0.68, 0.86, 10, 5, '70 9 34 8 110 10');
	band('water-face', 0.88, 1.02, 6.5, 2.6);

	// the top: the cut face of the soil, rings inside the ellipse, and splashes where drops land
	let cap = '';
	for (let k = 0.92; k > 0.1; k -= 0.12) {
		cap += `<ellipse cx="${f1(cx)}" cy="${f1(top)}" rx="${f1(rx * k)}" ry="${f1(ry * k)}" stroke-width="2.6"/>`;
	}
	add('soil-cap', cap);

	// the outline: the rim of the cut, the two sides, the bottom curve
	add(
		'rim',
		`<ellipse cx="${f1(cx)}" cy="${f1(top)}" rx="${f1(rx)}" ry="${f1(ry)}" stroke-width="3.4"/>` +
			`<path d="M${f1(cx - rx)} ${f1(top)}L${f1(cx - rx)} ${f1(bot)}A${f1(rx)} ${f1(ry)} 0 0 0 ${f1(cx + rx)} ${f1(bot)}L${f1(cx + rx)} ${f1(top)}" stroke-width="3.4"/>`
	);

	// rain falling onto the top
	for (let i = 0; i < 26; i++) {
		const x = cx - rx * 0.95 + r() * rx * 1.9;
		const y = 6 + r() * (top - ry - 30);
		const l = 9 + r() * 13;
		add('rain', `<path d="M${f1(x)} ${f1(y)}l${f1(-l * 0.22)} ${f1(l)}" stroke-width="${f1(2.2 + r() * 1.3)}"/>`);
	}
	// clean drops out of the bottom, and a ring where they land
	const out = bot + ry;
	for (const [dx, dy, l] of [[-2, 8, 16], [1, 36, 12]]) {
		add('water', `<path d="M${f1(cx + dx)} ${f1(out + dy)}l0 ${l}" stroke-width="3.4"/>`);
	}
	for (let k = 8; k < 44; k += 9) {
		add('water', `<ellipse cx="${f1(cx)}" cy="${f1(H - 12)}" rx="${k}" ry="${f1(k * 0.24)}" stroke-width="1.6"/>`);
	}

	// everything on the front face is cut to the cylinder
	const inside = ['soil', 'sand', 'peb', 'clay', 'rock'];
	return { W, H, parts, clip, inside };
}

async function bake(name, piece, widths) {
	for (const [look, tones] of Object.entries(LOOKS)) {
		const tone = (k) => tones[k.replace(/-(cap|face)$/, '')];
		const used = Object.fromEntries(Object.keys(piece.parts).map((k) => [k, tone(k)]));
		let body = '';
		for (const [k, part] of Object.entries(piece.parts)) {
			const g = group(k, part);
			// the core's layers are cut to its shape; its water band is too, but not the drips below
			if (piece.clip && (piece.inside.includes(k) || k === 'water-face')) body += `<g clip-path="url(#core)">${g}</g>`;
			else body += g;
		}
		if (piece.clip) body = `<defs><clipPath id="core"><path d="${piece.clip}"/></clipPath></defs>` + body;
		const src = svg(piece.W, piece.H, used, body);
		for (const w of widths) {
			const png = new Resvg(src, { fitTo: { mode: 'width', value: w } }).render().asPng();
			const webp = await sharp(png).webp({ quality: 70, alphaQuality: 85, effort: 6 }).toBuffer();
			const file = `${name}-${look}-${w}.webp`;
			await writeFile(new URL(file, out), webp);
			console.log(`${file.padEnd(28)} ${(webp.length / 1024).toFixed(1)} KB`);
		}
	}
}

await mkdir(out, { recursive: true });
// the homepage: the ground down to the bedrock, under an empty sky
await bake('hero', ground({ W: 1440, H: 810, top: 510, rainH: 0, seed: 7 }), [1440, 2880]);
// the core sample that stands on the right of the homepage hero
await bake('core', core({ W: 560, H: 860, seed: 5 }), [560, 1120]);
// the foot of every other page: the same ground, squeezed into a band
await bake('foot', ground({ W: 1440, H: 120, top: 14, rainH: 0, seed: 11, thin: 0.42 }), [1440, 2880]);
