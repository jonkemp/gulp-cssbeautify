# [gulp](https://github.com/wearefractal/gulp)-cssbeautify ![Build Status](https://github.com/jonkemp/gulp-cssbeautify/actions/workflows/main.yml/badge.svg?branch=master)

> [CSS Beautify](https://github.com/senchalabs/cssbeautify) automatically formats your style to be consistent and easy to read


Given the following style:

```css
.menu{color:red} .navigation{background-color:#333}
```

CSS Beautify will produce:

```css
.menu {
    color: red
}

.navigation {
    background-color: #333
}
```


## Install

Install with [npm](https://npmjs.org/package/gulp-cssbeautify)

```
npm install --save-dev gulp-cssbeautify
```


## Example

```js
var gulp = require('gulp'),
    cssbeautify = require('gulp-cssbeautify');

gulp.task('css', function() {
    return gulp.src('./styles/*.css')
        .pipe(cssbeautify())
        .pipe(gulp.dest('./styles/'));
});
```

With options:

```js
var gulp = require('gulp'),
    cssbeautify = require('gulp-cssbeautify');

gulp.task('css', function() {
    return gulp.src('./styles/*.css')
        .pipe(cssbeautify({
            indent: '  ',
            openbrace: 'separate-line',
            autosemicolon: true
        }))
        .pipe(gulp.dest('./styles/'));
});
```


## API

### cssbeautify(options)


#### options.indent

Type: `String`  
Default: <code>'&nbsp;&nbsp;&nbsp;&nbsp;'</code>  

Spaces to use for indentation.


#### options.openbrace

Type: `String`  
Default: `end-of-line`  
Values: `end-of-line`, `separate-line`

Defines the placement of open curly brace.


#### options.autosemicolon

Type: `Boolean`  
Default: `false`

Always inserts a semicolon after the last ruleset.


## License

MIT © [Jonathan Kemp](http://jonkemp.com)

## Development

Use Node 24 for `npm ci`, `npm run lint` and `npm test`. To watch tests, run
`node --watch test/main.js`. Node 12, 14 and 16 run the same test cases
sequentially without the built-in test runner. Recheck the scoped glob and
minimatch overrides when updating c8.

## Coverage

Use Node 24 with full Git history. Run `npm run coverage:gate` for a fresh
suite and both checks, `npm run coverage` for reports alone, or
`npm run test:coverage-gate` for policy fixtures.

The inventory covers `index.js`.
The c8 line floor is 25/27, measured using the tests from `2f43319`.
The old nyc count was 15/16. The providers count lines differently.
At least 80% of changed code lines must have hits. Blanks, comments and
lines containing only grouping delimiters, commas or semicolons are excluded
from this comparison. Zero eligible lines is N/A. Branches, statements
and functions are informational.

The Linux Node 24 job reports missed lines in the Actions summary and keeps
`gate.json`, `coverage-final.json` and `lcov.info` for seven days.
PRs compare with the merge base and pushes with the previous tip.
Clean local and manual runs use the first parent. A root commit counts all
production lines. Local edits compare with HEAD.
