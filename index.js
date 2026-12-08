module.exports = {
  overrides: [
    {
      "files": ["*.vue"],
      "customSyntax": "postcss-html"
    }
  ],

  extends: [
    "stylelint-config-standard-scss",
    "@stylistic/stylelint-config"
  ],

  plugins: [
    "./rules/at-rule-conditional-parentheses",
    "./rules/filename-class-match",
    "./rules/keyframes-comment",
    "./rules/media-queries-comment",
    "./rules/mixins-comment",
    "./rules/no-inline-colors",
    "./rules/right-to-left-comment",
    "./rules/rule-empty-line-before",
    "./rules/selector-class-interpolation",
    "./rules/variables-comment",

    "stylelint-order"
  ],

  rules: {
    // General rules
    "alpha-value-notation": "number",
    "at-rule-empty-line-before": [
      "always",
      {
        "except": ["blockless-after-same-name-blockless", "first-nested"],
        "ignore": ["after-comment", "blockless-after-blockless"],
        "ignoreAtRules": ["else"]
      }
    ],
    "block-no-empty": true,
    "color-function-notation": "legacy",
    "color-hex-length": "long",
    "color-no-invalid-hex": true,
    "custom-property-pattern": [
      "^([a-z][a-z0-9]*)(-[a-z0-9]+)*$",

      {
        "message": "Expected CSS variable name to be kebab-case"
      }
    ],
    "declaration-block-no-redundant-longhand-properties": [
      true,

      {
        "ignoreShorthands": [
          "inset",
          "overflow",
          "place-self"
        ]
      }
    ],
    "declaration-block-single-line-max-declarations": 1,
    "declaration-property-value-disallowed-list": {
      "border": ["none"],
      "border-top": ["none"],
      "border-right": ["none"],
      "border-bottom": ["none"],
      "border-left": ["none"],
      "outline": ["none"]
    },
    "keyframe-block-no-duplicate-selectors": null,
    "media-feature-range-notation": "prefix",
    "no-descending-specificity": null,
    "number-max-precision": 5,
    "rule-empty-line-before": [
      "always-multi-line",

      {
        "except": ["first-nested"],
        "ignore": ["after-comment"]
      }
    ],
    "selector-class-pattern": null,
    "selector-not-notation": "simple",
    "selector-pseudo-class-no-unknown": [
      true,

      {
        "ignorePseudoClasses": [
          "export"
        ]
      }
    ],
    "selector-pseudo-element-colon-notation": "single",

    // SCSS rules
    "scss/at-rule-conditional-no-parentheses": null,
    "scss/dollar-variable-empty-line-before": null,
    "scss/load-no-partial-leading-underscore": null,
    "scss/map-keys-quotes": "always",
    "scss/no-global-function-names": null,
    "scss/operator-no-newline-after": null,

    // Stylistic rules
    "@stylistic/block-closing-brace-newline-after": [
      "always",

      {
        "ignoreAtRules": ["if", "else"]
      }
    ],
    "@stylistic/color-hex-case": "lower",
    "@stylistic/declaration-colon-newline-after": null,
    "@stylistic/declaration-block-trailing-semicolon": "always",
    "@stylistic/indentation": [
      2,

      {
        "ignore": ["inside-parens"]
      }
    ],
    "@stylistic/number-leading-zero": "always",
    "@stylistic/property-case": "lower",
    "@stylistic/selector-pseudo-class-case": "lower",
    "@stylistic/selector-pseudo-element-case": "lower",
    "@stylistic/string-quotes": "double",
    "@stylistic/unit-case": "lower",

    // Order rules
    "order/order": [
      "dollar-variables",
      "declarations",
      "rules"
    ],

    // Crisp rules
    "crisp/at-rule-conditional-parentheses": true,
    "crisp/filename-class-match": true,
    "crisp/keyframes-comment": true,
    "crisp/media-queries-comment": true,
    "crisp/mixins-comment": true,
    "crisp/no-inline-colors": true,
    "crisp/right-to-left-comment": true,
    "crisp/rule-empty-line-before": true,
    "crisp/selector-class-interpolation": true,
    "crisp/variables-comment": true
  }
}
