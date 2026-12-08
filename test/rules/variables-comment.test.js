const assert = require("node:assert/strict");
const { test } = require("node:test");
const { lint, expectWarnings } = require("../helpers/lint");

const rule = "variables-comment";
const options = { filename: "Home.vue" };
const scope = '$c: ".home";';
const variables = "$title-margin: 10px;\n$link-padding: 24px;";
const selectors = "#{$c} {\n  #{$c}__title {}\n}";
const valid = `${scope}\n\n// VARIABLES\n${variables}\n\n${selectors}`;

test(`${rule}: accepts the expected layout`, async () => {
  await expectWarnings(rule, valid, 0, options);
});

test(`${rule}: accepts variables without $c`, async () => {
  await expectWarnings(rule, `// VARIABLES\n${variables}\n\n.home {}`, 0, options);
});

test(`${rule}: accepts files without variables`, async () => {
  await expectWarnings(rule, `${scope}\n\n${selectors}`, 0, options);
});

test(`${rule}: ignores variables nested in selectors`, async () => {
  await expectWarnings(rule, `${scope}\n\n#{$c} {\n  $local: 1px;\n  margin: $local;\n}`, 0, options);
});

test(`${rule}: skips non-Vue files`, async () => {
  await expectWarnings(rule, `${scope}\n${variables}`, 0, { filename: "Home.scss" });
});

test(`${rule}: reports and fixes a missing comment`, async () => {
  const code = `${scope}\n\n${variables}\n\n${selectors}`;
  const { warnings } = await expectWarnings(rule, code, 1, options);
  assert.match(warnings[0].text, /\/\/ VARIABLES/);

  const fixed = await lint(rule, code, { ...options, fix: true });
  assert.ok(fixed.code.includes(valid), fixed.code);
  await expectWarnings(rule, valid, 0, options);
});

test(`${rule}: normalizes loose comments`, async () => {
  for (const comment of ["/* VARIABLES */", "// variables", "// --> SCSS VARIABLES <--", "//VARIABLES"]) {
    const code = `${scope}\n\n${comment}\n${variables}\n\n${selectors}`;
    await expectWarnings(rule, code, 1, options);

    const fixed = await lint(rule, code, { ...options, fix: true });
    assert.ok(fixed.code.includes(valid), fixed.code);
  }
});

test(`${rule}: does not accept an unrelated comment`, async () => {
  const code = `${scope}\n\n// Spacing\n${variables}\n\n${selectors}`;
  await expectWarnings(rule, code, 1, options);

  const fixed = await lint(rule, code, { ...options, fix: true });
  assert.ok(fixed.code.includes(`// Spacing\n// VARIABLES\n${variables}`), fixed.code);
});

test(`${rule}: rejects variables declared before $c`, async () => {
  const code = `// VARIABLES\n${variables}\n\n${scope}\n\n${selectors}`;
  const { warnings } = await expectWarnings(rule, code, 2, options);
  assert.match(warnings[0].text, /after \$c/);
});

test(`${rule}: rejects variables declared after selectors`, async () => {
  const code = `${scope}\n\n// VARIABLES\n$a: 1px;\n\n${selectors}\n\n$b: 2px;`;
  const { warnings } = await expectWarnings(rule, code, 1, options);
  assert.match(warnings[0].text, /before the first selector/);
});

test(`${rule}: checks each style tag independently`, async () => {
  const result = await lint(rule, `${variables}\n</style>\n<style lang="scss">\n${variables}`, options);
  assert.equal(result.warnings.length, 2);
});
