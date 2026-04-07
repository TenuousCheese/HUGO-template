// https://github.com/FullHuman/purgecss/issues/1295
const purgeImport = require('@fullhuman/postcss-purgecss');
const purgeCSSPlugin = purgeImport.purgeCSSPlugin || purgeImport.default || purgeImport;

module.exports = {
	plugins: [
		purgeCSSPlugin({
			content: ['./public/**/*.html'],
			defaultExtractor: content => content.match(/[\w-/:]+(?<!:)/g) || [],
			safelist: {
				standard: [':hover', ':focus', 'button', 'button:focus', ':where', ':is'],
				deep: [/cookie-consent-modal$/]
			}
		}),
		require('autoprefixer'),
		require('cssnano')({
			preset: 'default'
		})
	]
};