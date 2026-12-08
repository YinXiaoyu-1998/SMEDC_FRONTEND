const STORAGE_NAMES = new Set(["localStorage", "sessionStorage"]);
const GLOBAL_OBJECTS = new Set(["globalThis", "window", "self"]);
function staticString(node) {
  if (!node) return null;
  if (node.type === "Literal" && typeof node.value === "string") {
    return node.value;
  }
  if (node.type === "TemplateLiteral" && node.expressions.length === 0) {
    return node.quasis[0].value.cooked;
  }
  return null;
}

function propertyName(node) {
  if (!node.computed) {
    return node.property.type === "Identifier" ? node.property.name : null;
  }
  return staticString(node.property);
}

export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow business data in global browser storage such as localStorage and sessionStorage",
    },
    schema: [],
    messages: {
      storage:
        "Keep business data in memory. Only the language preference may be persisted through src/i18n/text.ts.",
    },
  },
  create(context) {
    const globalObject = (node) =>
      node?.type === "Identifier" &&
      GLOBAL_OBJECTS.has(node.name) &&
      context.sourceCode.isGlobalReference(node);

    return {
      Identifier(node) {
        if (
          STORAGE_NAMES.has(node.name) &&
          context.sourceCode.isGlobalReference(node)
        ) {
          context.report({ node, messageId: "storage" });
        }
      },
      MemberExpression(node) {
        if (!globalObject(node.object)) return;
        const name = propertyName(node);
        if (name !== null && STORAGE_NAMES.has(name)) {
          context.report({ node, messageId: "storage" });
        }
      },
      CallExpression(node) {
        if (node.callee.type !== "MemberExpression") return;
        if (
          node.callee.object.name !== "Reflect" ||
          !context.sourceCode.isGlobalReference(node.callee.object)
        )
          return;
        if (propertyName(node.callee) !== "get") return;
        if (node.arguments.length < 2) return;
        if (!globalObject(node.arguments[0])) {
          return;
        }

        const name = staticString(node.arguments[1]);
        if (name !== null && STORAGE_NAMES.has(name)) {
          context.report({ node, messageId: "storage" });
        }
      },
    };
  },
};
