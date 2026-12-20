// The code colours, made for the site's paper and ink: clay for keywords, moss for strings,
// spring water for numbers and constants, soil for functions. Shiki picks light or dark with
// `light-dark()`, so they follow the page's theme.

/** @param {'light' | 'dark'} type @param {Record<string, string>} c */
const theme = (type, c) => ({
	name: `neosanitize-${type}`,
	type,
	colors: { 'editor.background': c.bg, 'editor.foreground': c.fg },
	tokenColors: [
		{ settings: { foreground: c.fg } },
		{ scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: c.comment, fontStyle: 'italic' } },
		{ scope: ['keyword', 'storage', 'storage.type', 'storage.modifier', 'keyword.operator.new', 'keyword.control'], settings: { foreground: c.keyword } },
		{ scope: ['string', 'string.quoted', 'string.template', 'punctuation.definition.string'], settings: { foreground: c.string } },
		{ scope: ['constant', 'constant.numeric', 'constant.language', 'support.constant', 'variable.other.constant'], settings: { foreground: c.constant } },
		{ scope: ['entity.name.function', 'support.function', 'meta.function-call entity.name.function'], settings: { foreground: c.fn } },
		{ scope: ['entity.name.type', 'entity.name.class', 'support.type', 'support.class'], settings: { foreground: c.type } },
		{ scope: ['entity.name.tag', 'punctuation.definition.tag'], settings: { foreground: c.keyword } },
		{ scope: ['entity.other.attribute-name'], settings: { foreground: c.fn } },
		{ scope: ['punctuation', 'meta.brace', 'keyword.operator'], settings: { foreground: c.punct } },
		{ scope: ['variable.parameter', 'variable.other.property', 'meta.object-literal.key'], settings: { foreground: c.fg } },
		{ scope: ['markup.inserted'], settings: { foreground: c.string } },
		{ scope: ['markup.deleted'], settings: { foreground: c.keyword } },
	],
});

export const themes = {
	light: theme('light', {
		bg: '#ebeae4',
		fg: '#22201d',
		comment: '#76716a',
		keyword: '#a3461f',
		string: '#4c6a35',
		constant: '#2b6c8c',
		fn: '#6b4a35',
		type: '#7a5a1f',
		punct: '#5a564e',
	}),
	dark: theme('dark', {
		bg: '#181817',
		fg: '#e6e3da',
		comment: '#8f8a80',
		keyword: '#e8916a',
		string: '#a9c48c',
		constant: '#7cc0dc',
		fn: '#d9b28a',
		type: '#dcc38b',
		punct: '#aaa59b',
	}),
};
