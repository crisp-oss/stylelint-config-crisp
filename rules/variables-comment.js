const stylelint = require("stylelint");

const ruleName = "crisp/variables-comment";
const text = "VARIABLES";
const commentLine = `// ${text}`;
const looseCommentPattern = /^\s*(?:-->\s*)?(?:SCSS\s+)?VARIABLES(?:\s*<--)?\s*$/i;

const messages = stylelint.utils.ruleMessages(ruleName, {
  expected: `Expected "${commentLine}" comment before the first variable declaration`,
  expectedAfterScope: "Expected variables to be declared after $c",
  expectedBeforeSelectors: "Expected variables to be declared before the first selector"
});

const ruleFunction = (primaryOption, secondaryOptions, context) => {
  return (root, result) => {
    // Validate options for the rule
    const validOptions = stylelint.utils.validateOptions(result, ruleName, {
      actual: primaryOption,
      possible: [true]
    });

    if (!validOptions) {
      return;
    }

    // Skip non-Vue files
    if (!root.source.input.file || !root.source.input.file.endsWith(".vue")) {
      return;
    }

    // Each `<style>` tag is parsed as its own root inside an HTML document
    const styleRoots = root.type === "document" ? root.nodes : [root];
    const newline = root.source.input.css.includes("\r\n") ? "\r\n" : "\n";

    for (const styleRoot of styleRoots) {
      checkStyleRoot(styleRoot, result, newline);
    }
  };
};

// Check variables declared at the top-level of a style root
function checkStyleRoot(styleRoot, result, newline) {
  const nodes = styleRoot.nodes || [];
  const variables = nodes.filter(isVariable);

  if (variables.length === 0) {
    return;
  }

  const scopeIndex = nodes.findIndex(isScopeVariable);
  const firstRuleIndex = nodes.findIndex(node => node.type === "rule");
  const report = (message, node, fix) => {
    stylelint.utils.report({ ruleName, result, node, message, fix });
  };

  // Variables must sit between `$c` and the first selector
  for (const variable of variables) {
    const index = nodes.indexOf(variable);

    if (scopeIndex !== -1 && index < scopeIndex) {
      report(messages.expectedAfterScope, variable);
    }

    if (firstRuleIndex !== -1 && index > firstRuleIndex) {
      report(messages.expectedBeforeSelectors, variable);
    }
  }

  // The first variable must be introduced by the section comment
  const firstVariable = variables[0];
  const previousNode = firstVariable.prev();
  const isComment = previousNode && previousNode.type === "comment";
  const isExactComment = isComment &&
    previousNode.text === text &&
    previousNode.raws.inline === true &&
    previousNode.raws.left === " " &&
    !previousNode.raws.right;

  if (isExactComment) {
    return;
  }

  report(messages.expected, firstVariable, () => {
    const raws = { inline: true, left: " ", right: "", text };

    if (isComment && looseCommentPattern.test(previousNode.text)) {
      previousNode.text = text;
      Object.assign(previousNode.raws, raws);
    } else {
      styleRoot.insertBefore(firstVariable, {
        text,
        source: firstVariable.source,
        raws: { ...raws, before: firstVariable.raws.before || "" }
      });

      firstVariable.raws.before = newline;
    }
  });
}

// Check if a node is the `$c` scope variable
function isScopeVariable(node) {
  return node.type === "decl" && node.prop === "$c";
}

// Check if a node is a Sass variable (other than `$c`)
function isVariable(node) {
  return node.type === "decl" && node.prop.startsWith("$") && node.prop !== "$c";
}

ruleFunction.ruleName = ruleName;
ruleFunction.messages = messages;
ruleFunction.meta = { fixable: true };

module.exports = stylelint.createPlugin(ruleName, ruleFunction);
