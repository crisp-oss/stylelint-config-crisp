const sectionCommentRule = require("./utils/section-comment-rule");

const RTL_ATTRIBUTE_PATTERN = /\[\s*dir\s*=\s*(["']?)rtl\1\s*(?:i\s*)?\]/i;
const WRAPPER_SELECTOR_PATTERN = /^\s*(?:html|body|:root)\s*$/i;

// Match `[dir="rtl"]` blocks, and document wrappers that only hold such blocks
//   (eg. `html { &[dir="rtl"] {} }`), so the heading sits before the wrapper.
function isRightToLeftRule(rule) {
  if (RTL_ATTRIBUTE_PATTERN.test(rule.selector || "")) {
    return true;
  }

  if (!WRAPPER_SELECTOR_PATTERN.test(rule.selector || "")) {
    return false;
  }

  const children = (rule.nodes || []).filter((node) => node.type !== "comment");

  return children.length > 0 && children.every((node) => {
    return node.type === "rule" && isRightToLeftRule(node);
  });
}

module.exports = sectionCommentRule(
  "crisp/right-to-left-comment",
  "RIGHT-TO-LEFT",
  isRightToLeftRule,
  ["mixin"],
  { nodeType: "rule" }
);
