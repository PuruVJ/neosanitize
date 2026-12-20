/**
 * Lays a docs page out in pairs: each section's words in the middle, its code in a column on the
 * right. It runs on the page's markdown before ogygia reads it. It cuts the page at each `## `
 * heading, and moves every top-level code fence in a section into that section's code column.
 * Everything else (lists, tables, the bench charts, indented code in a list) stays with the words.
 * A page with no top-level code fence is left alone, so it reads in one column.
 *
 * theme.css does the layout, keyed off `.og-pair`.
 */

const PAGE_RE = /[/\\]src[/\\]content[/\\]docs[/\\].*\+doc\.svx$/;
const FENCE_RE = /^(`{3,}|~{3,})/;

/** The markdown of one page, with its sections wrapped in pairs, or null to leave it as it is. */
export function pairUp(source) {
	const lines = source.replace(/\r\n/g, '\n').split('\n');
	const head = [];
	let i = 0;

	// the frontmatter and a top-level <script> stay at the top, outside the pairs
	if (lines[0] === '---') {
		let end = lines.indexOf('---', 1);
		if (end === -1) return null;
		head.push(...lines.slice(0, end + 1));
		i = end + 1;
	}
	for (; i < lines.length; i++) {
		const line = lines[i];
		if (line.trim() === '') {
			head.push(line);
			continue;
		}
		if (line.startsWith('<script')) {
			let end = i;
			while (end < lines.length && !lines[end].includes('</script>')) end++;
			head.push(...lines.slice(i, end + 1));
			i = end;
			continue;
		}
		break;
	}

	const sections = [{ words: [], codes: [] }];
	let found = false;
	while (i < lines.length) {
		const line = lines[i];
		const open = FENCE_RE.exec(line);
		if (open) {
			// a fence at the start of the line: the whole block goes to the code column
			const mark = open[1];
			let end = i + 1;
			while (end < lines.length && !lines[end].startsWith(mark)) end++;
			sections.at(-1).codes.push(lines.slice(i, end + 1).join('\n'));
			found = true;
			i = end + 1;
			continue;
		}
		if (line.startsWith('## ')) sections.push({ words: [], codes: [] });
		sections.at(-1).words.push(line);
		i++;
	}
	if (!found) return null;

	const out = [head.join('\n')];
	for (const { words, codes } of sections) {
		const text = words.join('\n').replace(/\n{3,}/g, '\n\n').trim();
		if (!text && !codes.length) continue;
		out.push(
			'<section class="og-pair">\n<div class="og-words">\n\n' +
				text +
				'\n\n</div>\n' +
				(codes.length
					? '<div class="og-codes">\n\n' + codes.join('\n\n') + '\n\n</div>\n'
					: '<div class="og-codes"></div>\n') +
				'</section>'
		);
	}
	return out.join('\n\n') + '\n';
}

/** The Vite plugin. It goes before `content()`, so ogygia reads the paired markdown. */
export function pairs() {
	return {
		name: 'neosanitize-docs-pairs',
		enforce: 'pre',
		transform(code, id) {
			if (!PAGE_RE.test(id.split('?')[0])) return null;
			const out = pairUp(code);
			return out === null ? null : { code: out, map: null };
		},
	};
}
