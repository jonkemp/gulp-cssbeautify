const assert = require('assert').strict;
const { once } = require('events');
const fs = require('fs');
const path = require('path');
const Vinyl = require('vinyl');
const beautify = require('../index');
const cssbeautify = require('cssbeautify');

async function compare(input, options) {
    const stream = beautify(options);
    const file = new Vinyl({
        path: '/test/fixture/file.css',
        cwd: '/test/',
        base: '/test/fixture/',
        contents: Buffer.from(input.join('\n'))
    });
    const expected = cssbeautify(String(file.contents), options);
    const result = once(stream, 'data');

    stream.end(file);
    const [ output ] = await result;

    assert.equal(output.path, path.normalize('/test/fixture/file.css'));
    assert.equal(output.relative, 'file.css');
    assert(Buffer.isBuffer(output.contents));
    assert.equal(String(output.contents), expected);
}

function suite(it) {
    it('should let null files pass through', async () => {
        const file = new Vinyl({ path: 'null.md', contents: null });
        const stream = beautify();
        const files = [];
        const ended = once(stream, 'end');

        stream.on('data', output => files.push(output));
        stream.end(file);
        await ended;
        assert.equal(files.length, 1);
        assert.equal(files[0], file);
        assert.equal(file.path, 'null.md');
        assert.equal(file.contents, null);
    });

    it('should emit error on streamed file', async () => {
        const stream = beautify();
        const error = once(stream, 'error');
        const contents = fs.createReadStream(path.join(__dirname, 'file.css'));

        try {
            stream.end(new Vinyl({ path: 'file.css', contents }));
            const [ err ] = await error;

            assert.equal(err.message, 'Streaming not supported');
        } finally {
            contents.destroy();
        }
    });

    it('Should handle simple style', () => {
        const input = [
            'menu { color: blue; }',
            '',
            'box { border-radius: 4px; background-color: red }',
            '',
            'a { color: green }',
            'b { color: red }'
        ];
        const options = {};

        return compare(input, options);
    });

    it('Should handle block comments', () => {
        const input = [
            '/* line comment */',
            'navigation { color: blue }',
            '',
            'menu {',
            '    /* line comment inside */',
            '    border: 2px',
            '}',
            '',
            '/* block',
            ' comment */',
            'sidebar { color: red }',
            '',
            'invisible {',
            '    /* block',
            '     * comment',
            '     * inside */',
            '    color: #eee',
            '}'
        ];
        const options = {};

        return compare(input, options);
    });

    it('Should handle indentation', () => {
        const input = [
            '     navigation {',
            '    color: blue',
            '  }'
        ];
        const options = {};

        return compare(input, options);
    });

    it('Should handle indentation with spaces', () => {
        const input = [
            '     navigation {',
            '    color: blue',
            '  }'
        ];
        const options = {
            indent: '  ',
        };

        return compare(input, options);
    });

    it('Should handle indentation with tabs', () => {
        const input = [
            '     navigation {',
            '    color: blue',
            '  }'
        ];
        const options = {
            indent: '\t',
        };

        return compare(input, options);
    });

    it('Should handle blank lines and spaces', () => {
        const input = [
            '/* only one blank line between */',
            'menu { color: red }',
            '',
            '',
            '',
            '',
            'navi { color: black }',
            '',
            '/* automatically insert a blank line */',
            'button { border: 1px } sidebar { color: #ffe }',
            '',
            '/* always whitespace before { */',
            'hidden{opacity:0%}',
            '',
            '/* no blank lines inside ruleset */',
            'imprint {',
            '  color: blue;',
            '',
            '',
            '    opacity: 0.5;',
            '',
            '   font-size: small',
            '}',
            '',
            '/* before colon: no space, after colon: one space only */',
            'footer {',
            '      font-family:     Arial;',
            '',
            '  float   :right;',
            '  }'
        ];
        const options = {};

        return compare(input, options);
    });

    it('Should handle quoted string', () => {
        const input = [
            'nav:after{content:\'}\'}',
            'nav:before{content:"}"}'
        ];
        const options = {};

        return compare(input, options);
    });

    it('Should handle selectors', () => {
        const input = [
            '* { border: 0px solid blue; }',
            'div[class="{}"] { color: red; }',
            'a[id=\\"foo"] { padding: 0; }',
            '[id=\\"foo"] { margin: 0; }',
            '#menu, #nav, #footer { color: royalblue; }'
        ];
        const options = {};

        return compare(input, options);
    });

    it('Should handle empty rule', () => {
        const input = [
            'menu{}'
        ];
        const options = {
            autosemicolon: true
        };

        return compare(input, options);
    });

    it('Should handle @font-face directive', () => {
        const input = [
            '@font-face{ color:     black; background-color:blue}'
        ];
        const options = {
            autosemicolon: true
        };

        return compare(input, options);
    });

    it('Should handle @import directive', () => {
        const input = [
            'menu{background-color:red} @import url(\'foobar.css\') screen;',
            'nav{margin:0}'
        ];
        const options = {};

        return compare(input, options);
    });

    it('Should handle @media directive', () => {
        const input = [
            '@import "subs.css";',
            '@import "print-main.css" print;',
            '@media print {',
            '  body { font-size: 10pt }',
            '  nav { color: blue; }',
            '}',
            'h1 {color: red; }'
        ];
        const options = {};

        return compare(input, options);
    });

    it('Should handle @media directive (auto-semicolon)', () => {
        const input = [
            '@media screen {',
            '  menu { color: navy }',
            '}'
        ];
        const options = {
            autosemicolon: true
        };

        return compare(input, options);
    });

    it('Should handle url', () => {
        const input = [
            'menu { background-image: url(data:image/png;base64,AAAAAAA); }'
        ];
        const options = {};

        return compare(input, options);
    });

    it('Should handle animation keyframe', () => {
        const input = [
            '@-webkit-keyframes anim {',
            '0% { -webkit-transform: translate3d(0px, 0px, 0px); }',
            '100% { -webkit-transform: translate3d(150px, 0px, 0px) }}'
        ];
        const options = {};

        return compare(input, options);
    });
}

// The compatibility jobs predate node:test. Run the same cases sequentially.
if (Number(process.versions.node.split('.')[0]) >= 18) {
    suite(require('node:test').test);
} else {
    const timeout = setTimeout(() => {
        throw new Error('Test suite timed out');
    }, 10000);
    let pending = Promise.resolve();

    suite((name, run) => {
        pending = pending.then(run).then(() => console.log('ok', name));
    });
    pending.catch(err => {
        console.error(err);
        process.exitCode = 1;
    }).finally(() => clearTimeout(timeout));
}
