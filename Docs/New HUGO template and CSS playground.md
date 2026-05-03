# New HUGO template and CSS playground

## Create the base directory and initialise with node

```shell
mkdir sitename
cd sitename
npm init
```

## Install the dependencies

```shell
npm i -D @fullhuman/postcss-purgecss autoprefixer cookie-consent-js cssnano hugo-extended modernizr pagefind postcss postcss-cli
```

## Modify the *package.json* file

```json
{
  "name": "theme-builder",
  "version": "1.0.0",
  "description": "A basic theme builder using HUGO",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1",
    "prebuild": "npx modernizr -c ./modernizr-config.json -d ./assets/js/vendor",
    "build": "hugo --gc",
    "postbuild": "npx pagefind --site ./public",
    "server": "hugo server --buildDrafts --bind \"$(ipconfig getifaddr en0)\" --baseURL http://\"$(ipconfig getifaddr en0)\"",
    "update-deps": "npx npm-check-updates -i"
  },
  "author": "Nathan Stone",
  "license": "ISC",
  "devDependencies": {
    "@fullhuman/postcss-purgecss": "^7.0.2",
    "cookie-consent-js": "^2.1.10",
    "autoprefixer": "^10.4.21",
    "cssnano": "^7.0.7",
    "hugo-extended": "^0.147.9",
    "modernizr": "^3.13.1",
    "pagefind": "^1.3.0",
    "postcss": "^8.5.6",
    "postcss-cli": "^11.0.1"
  }
}
```

## Create the base HUGO site

```shell
npx hugo new site . --force
```

## Create theme folder

```shell
npx hugo new theme mytheme
```

## Download the HTML5-boilerplate code for copying

```shell
npm init html5-boilerplate boilerplate_dir
```

## Create the config files

```shell
mkdir -p config/_default config/development config production
touch config/_default/config.yaml
```

_/config/\_default/config.yaml_

```yaml
baseURL:				'https://someurl.com/'
languageCode:		'en-gb'
title:					'My new site'
theme:					'mytheme'

taxonomies:
  category:			'categories'
  tag:					'tags'

permalinks:
  page:
    posts:			'/blog/:year/:month/:slug/'
  section:
    posts:			'/blog/'
  taxonomy:
	  categories:	'/blog/:slug/'
    tags:				'/blog/:slug/'
  term:
	  categories:	'/blog/:section/:slug/'
    tags:				'/blog/:section/:slug/'

pygmentsUseClasses:		true
pygmentsCodefences:		true
```

_/postcss.config.js_

```js
// https://github.com/FullHuman/purgecss/issues/1295
// const { purgeCSSPlugin } = require('@fullhuman/postcss-purgecss');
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
```

_/modernizr-config.json_

```json
{
  "minify": true,
  "options": [
    "setClasses"
  ],
  "feature-detects": [
    "test/css/calc",
    "test/css/flexbox",
    "test/css/flexwrap",
    "test/css/fontface"
  ]
}
```

## Add any required render hooks to _markup/

_./layouts/\_markup/render-link.html_

```html
<a href="{{ .Destination | safeURL }}"{{ with .Title}} title="{{ . }}"{{ end }}{{ if strings.HasPrefix .Destination "http" }} target="_blank" rel="noopener"{{ end }}>{{ .Text }}</a>
```

_./layouts/\_markup/render-image.html_

```go
{{ partial "image.html" (dict "Context" . "Filename" .Destination "Alt" .Text "Caption" .Title)}}
```

_./layouts/\_partials/image.html_

```html
<!-- https://stackoverflow.com/questions/61095141/picture-srcset-with-webp-how-to-implement-sizes -->
{{ with .Context.Page.Resources.GetMatch (printf "**%s" .Filename)}}
{{ $img := .Fit "1200x800 jpg MitchellNetravali" }}
<figure>
    <picture>
        <source media="(max-width: 42rem)" srcset="{{ ($img.Resize "800x webp photo").RelPermalink }}" type="image/webp">
        <source srcset="{{ ($img.Resize "1200x webp").RelPermalink }}" type="image/webp">
        <source media="(max-width: 42rem)" srcset="{{ ($img.Resize "800x jpg").RelPermalink }}">
        <source srcset="{{ $img.RelPermalink }}">
		<img src="{{ $img.RelPermalink }}" alt="{{ $.Alt }}">
    </picture>    
    {{ with $.Caption }}<figcaption>{{ $.Context.Page.RenderString . }}</figcaption>{{ end }}
</figure>
{{ end }}
```

_./layouts/\_partials/head/css.html_

```html
{{ $mainoptions := (dict "targetPath" "css/main.css" "vars" site.Params.style "transpiler" "dartsass") }}
{{ $css := resources.Get "css/main.scss" | toCSS $mainoptions }}
{{ if not hugo.IsProduction }}
<link rel="stylesheet" href="{{ $css.RelPermalink }}" />
{{ else }}
	{{ $optcss := $css | postCSS | resources.PostProcess }}
<link rel="stylesheet" href="{{ $optcss.RelPermalink }}" />
{{ end }}
```

_./layouts/\_partials/head/js.html_

```html
{{- with and
	($mod := resources.Get "js/vendor/modernizr.js")
	($cook := resources.Get "js/vendor/cookie-consent.js")
	($main := resources.Get "js/main.js") }}
	{{- $opts := dict 
		"minify"			(not hugo.IsDevelopment)
		"sourcemap"		(cond hugo.IsDevelopment "external" "")
		"target"			"es2015"
		"targetpath"	"js/main.js"
	}}
	{{- $js := slice $mod $cook $main | resources.Concat "js/bundle.js" | js.Build $opts }}
    {{- if hugo.IsDevelopment }}
<script src="{{ $js.RelPermalink }}"></script>
    {{- else }}
      {{- with . | fingerprint }}
<script src="{{ $js.RelPermalink }}" integrity="{{ $js.Data.Integrity }}" crossorigin="anonymous"></script>
      {{- end }}
    {{- end }}
{{- end }}
```

*./assets/js/main.js*

```javascript
const cookieConsent = new CookieConsent({
	contentUrl: "/js/cookie-consent-content" // location of the language files
})
document.getElementById("cookieReset").addEventListener("click", (e) => {
	cookieConsent.reset();
	e.preventDefault();
	return false;
});

// Google Analytics: change UA-XXXXX-Y to be your site's ID.
if (cookieConsent.trackingAllowed()) {
window.ga = function () { ga.q.push(arguments) }; ga.q = []; ga.l = +new Date;
	ga('create', 'UA-XXXXX-Y', 'auto'); ga('set', 'anonymizeIp', true); ga('set', 'transport', 'beacon'); ga('send', 'pageview')
}
```

## Set up for Git

```shell
git init
git remote add origin <URL>
```

*./.gitignore*

```shell
# HUGO Files and folders
public/
node_modules/
resources/
/.hugo_build.lock

## OS Files
# Windows
Thumbs.db
ehthumbs.db
Desktop.ini
$RECYCLE.BIN/

# OSX
.DS_Store

# Additional
package-lock.json
```

## Push initial commit

```shell
git add .
git commit -a -m "[main] Initial commit"
git push -u origin main
```

## Using Git Worktree to deploy to Githup / Cloudflare pages

```shell
# git branch deploy - This isn't needed!
git checkout --orphan deploy
git reset --hard
git commit --allow-empty -m "[deploy] Initial commit"
git push -u origin deploy
git checkout main
```

## Build / deploy cycle

```shell
rm -rf public
git worktree add public deploy
npm run build
cd deploy
git add .
git commit -a -m "[deploy] whatever..."
git push
cd ..
git worktree remove public
```

## Create local 'remote' repo for versioning

```shell
git init [~/new-remote.git] --bare
cd someRepo
git remote add origin [~/new-remote.git]
git push -u origin [branch]
```

## Upload local remote to github

Create a repo on GitHub and copy the url

```shell
cd [~/new-remote.git]
git remote add origin [github-url]
git push origin --all [or --mirror]
```

## Download a github repo to use as local remote

```shell
git clone --bare [github-url] ~/new-remote.git
```

## Change remote URL

```shell
git remote set-url origin [new-URL]
```

