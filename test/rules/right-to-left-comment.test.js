const assert = require("node:assert/strict");
const path = require("node:path");
const { test } = require("node:test");
const stylelint = require("stylelint");
const { lint, expectWarnings } = require("../helpers/lint");

const rule = "right-to-left-comment";
const comment = "// --> RIGHT-TO-LEFT <--";
const options = { filename: "Component.vue" };

test(`${rule}: accepts a commented [dir="rtl"] block`, async () => {
  await expectWarnings(rule, `.a {\n  ${comment}\n\n  &[dir="rtl"] {\n    .b {}\n  }\n}`, 0, options);
});

test(`${rule}: accepts a commented html wrapper`, async () => {
  await expectWarnings(rule, `${comment}\n\nhtml {\n  &[dir="rtl"] {\n    .b {}\n  }\n}`, 0, options);
});

for (const selector of [
  '&[dir="rtl"]',
  "&[dir='rtl']",
  "&[dir=rtl]",
  '&[dir="rtl" i]',
  'html[dir="rtl"] .a',
  '[dir="rtl"] &',
  '.a, &[dir="rtl"]'
]) {
  test(`${rule}: requires and fixes heading for ${selector}`, async () => {
    const code = `.x {\n  display: block;\n\n  ${selector} {\n    .b {}\n  }\n}`;
    await expectWarnings(rule, code, 1, options);

    const fixed = await lint(rule, code, { ...options, fix: true });
    assert.ok(fixed.code.includes(`  display: block;\n\n  ${comment}\n\n  ${selector} {`), fixed.code);
    await expectWarnings(rule, fixed.code.match(/<style lang="scss">\n([\s\S]*)\n<\/style>/)[1], 0, options);
  });
}

test(`${rule}: places the heading before an html wrapper, not inside it`, async () => {
  const code = 'html {\n  &[dir="rtl"] {\n    .b {}\n  }\n}';
  const { warnings } = await expectWarnings(rule, code, 1, options);
  assert.equal(warnings[0].line, 3);

  const fixed = await lint(rule, code, { ...options, fix: true });
  assert.ok(fixed.code.includes(`${comment}\n\nhtml {\n  &[dir="rtl"] {`), fixed.code);
});

test(`${rule}: requires the heading inside wrappers with other content`, async () => {
  const code = 'html {\n  color: black;\n\n  &[dir="rtl"] {\n    .b {}\n  }\n}';
  const fixed = await lint(rule, code, { ...options, fix: true });
  assert.ok(fixed.code.includes(`  color: black;\n\n  ${comment}\n\n  &[dir="rtl"] {`), fixed.code);
});

test(`${rule}: the user example passes as-is`, async () => {
  const code = `#{$c} {
  display: block;

  ${comment}

  &[dir="rtl"] {
    #{$c} {
      #{$c}__actions {
        #{$c}__action {
          #{$c}__action-arrow {
            transform: rotate(180deg);
          }
        }
      }
    }
  }
}`;
  await expectWarnings(rule, code, 0, options);
});

test(`${rule}: one heading covers siblings and nested blocks`, async () => {
  const code = `.a {\n  ${comment}\n\n  &[dir="rtl"] {\n    .b {\n      &[dir="rtl"] {}\n    }\n  }\n\n  html[dir="rtl"] & {}\n}`;
  await expectWarnings(rule, code, 0, options);
});

test(`${rule}: ignores ltr and unrelated attribute selectors`, async () => {
  await expectWarnings(rule, '.a {\n  &[dir="ltr"] {}\n  &[data-dir="rtl"] {}\n  &[dir="rtl-ish"] {}\n}', 0, options);
});

test(`${rule}: ignores blocks inside mixins`, async () => {
  await expectWarnings(rule, '@mixin flip {\n  &[dir="rtl"] {\n    transform: scaleX(-1);\n  }\n}', 0, options);
});

test(`${rule}: normalizes loose headings`, async () => {
  for (const loose of ["// right to left", "/* RIGHT-TO-LEFT */", "//--> RIGHT-TO-LEFT <--"]) {
    const code = `.a {\n  ${loose}\n  &[dir="rtl"] {}\n}`;
    const fixed = await lint(rule, code, { ...options, fix: true });
    assert.ok(fixed.code.includes(`.a {\n  ${comment}\n\n  &[dir="rtl"] {}\n}`), fixed.code);
  }
});

test(`${rule}: reports a missing empty line after the heading`, async () => {
  const { warnings } = await expectWarnings(rule, `.a {\n  ${comment}\n  &[dir="rtl"] {}\n}`, 1, options);
  assert.match(warnings[0].text, /empty line/);
});

test(`${rule}: works in standalone SCSS`, async () => {
  const fixed = await lint(rule, '&[dir="rtl"] {\n  .b {}\n}', { fix: true });
  assert.equal(fixed.code, `${comment}\n\n&[dir="rtl"] {\n  .b {}\n}`);
});

test(`${rule}: fixed output passes the complete configuration`, async () => {
  const code = `<template><div /></template>
<style lang="scss">
$c: ".component";

#{$c} {
  display: block;

  &[dir="rtl"] {
    #{$c}__arrow {
      transform: rotate(180deg);
    }
  }
}
</style>`;
  const config = require(path.resolve(__dirname, "../../index"));
  const fixed = await stylelint.lint({ code, codeFilename: "Component.vue", config, fix: true });
  assert.match(fixed.code, /display: block;\n\n {2}\/\/ --> RIGHT-TO-LEFT <--\n\n {2}&\[dir="rtl"\]/);
  const checked = await stylelint.lint({ code: fixed.code, codeFilename: "Component.vue", config });
  assert.deepEqual(checked.results[0].warnings, []);
});
