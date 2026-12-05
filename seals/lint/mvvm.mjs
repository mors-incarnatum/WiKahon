import { isBuiltin } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import importPlugin from "eslint-plugin-import";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tsconfig = ts.readConfigFile(path.join(root, "tsconfig.json"), ts.sys.readFile);
if (tsconfig.error) throw new Error(ts.flattenDiagnosticMessageText(tsconfig.error.messageText, "\n"));
const compilerOptions = ts.parseJsonConfigFileContent(tsconfig.config, ts.sys, root).options;
const canonicalPath = ts.createGetCanonicalFileName(ts.sys.useCaseSensitiveFileNames);
const moduleCache = ts.createModuleResolutionCache(root, canonicalPath, compilerOptions);
const extensions = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".mts", ".cts"];
const sourceFiles = ["**/*.{js,jsx,ts,tsx,mjs,cjs,mts,cts}"];
const boardProvider = "store/BoardProvider.tsx";
const boardStoreHooks = new Set(["useBoardReady", "useBoardSelector", "useBoardStore", "useBoardStoreApi"]);
const viewLayers = new Set(["view", "route", "store-provider"]);
const browserGlobals = new Set(["window", "globalThis", "self"]);
const timers = new Set(["setTimeout", "setInterval"]);
const clientModelApis = new Set([
  "services/auth/authService.ts",
  "services/chat/chatSocketService.ts",
  "services/cloud/cloudSyncService.ts",
  "services/scribble/scribbleOcrService.ts",
  "services/storage/backupService.ts",
  "services/storage/localProfileService.ts",
  "services/storage/mediaRepository.ts",
  "services/tts/ttsService.ts",
  "store/useBoardStore.ts",
]);

function projectPath(filename) {
  return path.relative(root, filename).replaceAll("\\", "/");
}

// Classify by responsibility, including the React provider currently housed in store/.
function classify(filename) {
  const p = projectPath(filename);
  if (p === boardProvider) return "store-provider";
  if (clientModelApis.has(p)) return "client-model-api";
  if (p === "proxy.ts" || p === "proxy.js") return "transport";
  if (/^app\/actions\//.test(p)) return "action";
  if (/^app\/(?:.*\/)?route\.[cm]?[jt]sx?$/.test(p)) return "transport";
  if (/^app\/components\//.test(p) || p === "app/theme.tsx") return "view";
  if (/^app\/(?:.*\/)?(?:page|layout|loading|error|not-found|global-error|default|template|manifest|sitemap|robots|opengraph-image|twitter-image|icon|apple-icon)\.[cm]?[jt]sx?$/.test(p)) return "route";
  if (/^app\//.test(p)) return "unknown";
  const server = /(?:^|\/)server\//.test(p) || /\.server\.[cm]?[jt]sx?$/.test(p);
  if (/^viewmodels\//.test(p) && server) return "server-viewmodel";
  if (/^viewmodels\//.test(p)) return "viewmodel";
  if (p === "models/supabase/server.ts") return "server-factory";
  if (p === "models/supabase/client.ts") return "browser-factory";
  if (/^(models|services|store)\//.test(p) && server) return "server-model";
  if (/^models\/supabase\//.test(p)) return "model";
  if (/^models\//.test(p)) return "contract";
  if (/^services\//.test(p) || /^store\//.test(p)) return "model";
  if (p === "lib/serverSession.ts" || (/^lib\//.test(p) && server)) return "server-shared";
  if (/^lib\/browser\//.test(p)) return "browser-platform";
  if (/^lib\//.test(p)) return "shared";
  return "unknown";
}

const allowed = {
  view: new Set(["view", "viewmodel", "shared", "contract"]),
  viewmodel: new Set(["viewmodel", "contract", "shared", "action", "client-model-api", "store-provider"]),
  "server-viewmodel": new Set(["server-viewmodel", "model", "server-model", "contract", "shared", "server-shared"]),
  contract: new Set(["contract", "shared"]),
  model: new Set(["model", "client-model-api", "browser-factory", "browser-platform", "contract", "shared"]),
  "client-model-api": new Set(["model", "client-model-api", "browser-factory", "browser-platform", "contract", "shared"]),
  "store-provider": new Set(["view", "viewmodel", "client-model-api", "shared", "contract"]),
  "browser-factory": new Set(["model", "browser-platform", "contract", "shared"]),
  "browser-platform": new Set(["browser-platform", "contract", "shared"]),
  "server-factory": new Set(["model", "server-model", "contract", "shared", "server-shared"]),
  "server-model": new Set(["model", "server-model", "server-factory", "contract", "shared", "server-shared"]),
  shared: new Set(["shared", "contract"]),
  "server-shared": new Set(["shared", "server-shared", "contract", "model", "server-model", "server-factory"]),
  transport: new Set(["model", "server-model", "contract", "shared", "server-shared"]),
  action: new Set(["model", "server-model", "contract", "shared", "server-shared"]),
  route: new Set(["view", "viewmodel", "server-viewmodel", "route", "store-provider", "shared", "server-shared", "contract"]),
};

const serverLayers = new Set(["server-model", "server-factory", "server-shared", "server-viewmodel"]);
const modelLayers = new Set(["model", "client-model-api", "server-model", "browser-factory", "browser-platform", "server-factory", "contract", "shared", "server-shared"]);
const viewModelLayers = new Set(["viewmodel", "server-viewmodel"]);
const databaseLayers = new Set(["model", "client-model-api", "server-model", "browser-factory", "server-factory"]);

const architecture = {
  meta: {
    type: "problem",
    docs: { description: "Enforce WiKahon MVVM dependency boundaries" },
    schema: [],
    messages: {
      unclassified: "First-party module is not classified by the MVVM policy: {{path}}.",
      dependency: "{{from}} modules may not depend on {{to}} modules ({{path}}).",
      typesOnly: "Views may import Model contracts as types only ({{path}}).",
      external: "{{from}} modules may not import {{path}}.",
      dynamic: "Use a statically resolvable literal module specifier so MVVM boundaries can be checked.",
      jsx: "{{from}} modules must remain headless and cannot render JSX.",
      createElement: "{{from}} modules must remain headless and cannot call React.createElement.",
      reactLoader: "Use static imports for React hooks in a ViewModel.",
      viewTimer: "Move View timers to a ViewModel.",
      modelDocument: "Keep document access in a browser adapter under lib/browser/.",
      boardStoreHooks: "ViewModels may import only the named board store hooks from BoardProvider.",
      serverOnly: "Server-only infrastructure must import 'server-only'.",
      serverAction: "Server Action modules must begin with the 'use server' directive.",
    },
  },
  create(context) {
    const filename = context.filename;
    const layer = classify(filename);
    const headless = modelLayers.has(layer) || viewModelLayers.has(layer);
    const documentRestricted = modelLayers.has(layer) && layer !== "browser-platform";
    const reactNamespaces = new Set();
    let clientModule = false;

    function literalValue(node) {
      if (node?.type === "Literal") return node.value;
      return undefined;
    }

    function isGlobal(identifier, scope = context.sourceCode.getScope(identifier)) {
      for (let current = scope; current; current = current.upper) {
        const binding = current.set.get(identifier.name);
        if (binding) return binding.defs.length === 0;
      }
      return true;
    }

    function isGlobalBrowserObject(node) {
      return node.type === "Identifier" && browserGlobals.has(node.name) && isGlobal(node);
    }

    function propertyName(node) {
      if (node.computed) return literalValue(node.property);
      return node.property.name;
    }

    function isRecoveryRouteGuard(node, resolved) {
      return !clientModule && projectPath(filename) === "app/reset-password/page.tsx" &&
        projectPath(resolved) === "services/auth/passwordRecovery.server.ts" &&
        node.type === "ImportDeclaration" && node.specifiers.length === 1 &&
        node.specifiers[0].type === "ImportSpecifier" && node.specifiers[0].imported.name === "canResetPassword";
    }

    function check(node, source, typeOnly = false) {
      if (typeof source !== "string") {
        context.report({ node, messageId: "dynamic" });
        return;
      }
      const internal = source.startsWith(".") || source.startsWith("@/");
      if (!internal) {
        if (viewModelLayers.has(layer) && source === "react" && (
          node.type === "ImportExpression" || node.type === "CallExpression" || node.type === "ExportAllDeclaration"
        )) {
          context.report({ node, messageId: "reactLoader" });
          return;
        }
        const uiLibrary = /^(react|react-dom|lucide-react)(\/|$)/.test(source);
        const dbLibrary = /^@supabase\//.test(source);
        const serverLibrary = isBuiltin(source) || /^(server-only$|next\/(headers|server)(\/|$))/.test(source);
        const clientLayer = clientModule || (headless && !serverLayers.has(layer)) || layer === "view";
        if (
          (modelLayers.has(layer) && uiLibrary) ||
          (viewModelLayers.has(layer) && /^(react-dom(\/|$)|react\/jsx(-dev)?-runtime$)/.test(source)) ||
          (dbLibrary && !databaseLayers.has(layer)) ||
          (clientLayer && serverLibrary)
        ) {
          context.report({ node, messageId: "external", data: { from: layer, path: source } });
        }
        return;
      }
      const resolved = ts.resolveModuleName(source, filename, compilerOptions, ts.sys, moduleCache)
        .resolvedModule?.resolvedFileName;
      // import/no-unresolved separately reports missing paths.
      if (!resolved) return;
      if (isRecoveryRouteGuard(node, resolved)) return;
      const target = classify(resolved);
      if (target === "unknown") {
        context.report({ node, messageId: "unclassified", data: { path: source } });
      } else if (!allowed[layer]?.has(target) || (clientModule && serverLayers.has(target))) {
        context.report({ node, messageId: "dependency", data: { from: layer, to: target, path: source } });
      } else if (layer === "viewmodel" && target === "store-provider") {
        const importsOnlyStoreHooks = node.type === "ImportDeclaration" && node.specifiers.length > 0 &&
          node.specifiers.every(specifier =>
            specifier.type === "ImportSpecifier" && boardStoreHooks.has(specifier.imported.name)
          );
        if (!importsOnlyStoreHooks) context.report({ node, messageId: "boardStoreHooks" });
      } else if (layer === "view" && target === "contract" && !typeOnly) {
        context.report({ node, messageId: "typesOnly", data: { path: source } });
      }
    }
    return {
      Program(node) {
        if (layer === "unknown") {
          context.report({ node, messageId: "unclassified", data: { path: path.relative(root, filename) } });
        }
        clientModule = node.body.some(statement => statement.directive === "use client");
        if (layer === "action" && !node.body.some(statement => statement.directive === "use server")) {
          context.report({ node, messageId: "serverAction" });
        }
        const protectedModule = node.body.some(statement =>
          statement.type === "ImportDeclaration" &&
          statement.source.value === "server-only" &&
          statement.importKind !== "type" &&
          statement.specifiers.length === 0
        );
        if (serverLayers.has(layer) && !protectedModule) {
          context.report({ node, messageId: "serverOnly" });
        }
      },
      ImportDeclaration(node) {
        const typeOnly = node.importKind === "type" || (
          node.specifiers.length > 0 && node.specifiers.every(specifier => specifier.importKind === "type")
        );
        check(node, node.source.value, typeOnly);
        if (!viewModelLayers.has(layer) || typeOnly || node.source.value !== "react") return;

        for (const specifier of node.specifiers) {
          if (specifier.type === "ImportDefaultSpecifier" || specifier.type === "ImportNamespaceSpecifier") {
            reactNamespaces.add(specifier.local.name);
          }
          if (specifier.importKind !== "type" && specifier.imported?.name === "createElement") {
            context.report({ node: specifier, messageId: "createElement", data: { from: layer } });
          }
        }
      },
      ExportNamedDeclaration(node) {
        if (!node.source) return;
        const typeOnly = node.exportKind === "type" || (
          node.specifiers.length > 0 && node.specifiers.every(specifier => specifier.exportKind === "type")
        );
        check(node, node.source.value, typeOnly);
        if (viewModelLayers.has(layer) && !typeOnly && node.source.value === "react") {
          for (const specifier of node.specifiers) {
            if (specifier.exportKind !== "type" && specifier.local?.name === "createElement") {
              context.report({ node: specifier, messageId: "createElement", data: { from: layer } });
            }
          }
        }
      },
      ExportAllDeclaration(node) { check(node, node.source.value, node.exportKind === "type"); },
      TSImportType(node) { check(node, literalValue(node.source ?? node.argument), true); },
      ImportExpression(node) { check(node, literalValue(node.source)); },
      CallExpression(node) {
        const callee = node.callee;
        if (callee.type === "Identifier" && callee.name === "require") check(node, literalValue(node.arguments[0]));
      },
      Identifier(node) {
        const isDocument = documentRestricted && node.name === "document";
        const isTimer = viewLayers.has(layer) && timers.has(node.name);
        if (!isDocument && !isTimer) return;

        const scope = context.sourceCode.getScope(node);
        const isReference = scope.references.some(reference => reference.identifier === node);
        if (!isReference || !isGlobal(node, scope)) return;

        if (isDocument) context.report({ node, messageId: "modelDocument" });
        if (isTimer) context.report({ node, messageId: "viewTimer" });
      },
      MemberExpression(node) {
        const property = propertyName(node);
        const browserObject = isGlobalBrowserObject(node.object);
        if (documentRestricted && property === "document" && browserObject) {
          context.report({ node, messageId: "modelDocument" });
        }
        if (viewLayers.has(layer) && timers.has(property) && browserObject) {
          context.report({ node, messageId: "viewTimer" });
        }
        if (headless && node.object.type === "Identifier" && reactNamespaces.has(node.object.name) && (
          property === "createElement"
        )) {
          context.report({ node, messageId: "createElement", data: { from: layer } });
        }
      },
      JSXElement(node) { if (headless) context.report({ node, messageId: "jsx", data: { from: layer } }); },
      JSXFragment(node) { if (headless) context.report({ node, messageId: "jsx", data: { from: layer } }); },
    };
  },
};

const mvvmConfig = [{
  name: "wikahon/mvvm",
  files: sourceFiles,
  ignores: ["tests/**", "scripts/**", "public/**", "lint/**", "*.config.{js,mjs,cjs,ts,mts,cts}", "next-env.d.ts"],
  plugins: { wikahon: { rules: { architecture } }, import: importPlugin },
  settings: { "import/resolver": { typescript: { project: path.join(root, "tsconfig.json") }, node: { extensions } } },
  rules: {
    "wikahon/architecture": "error",
    // Next.js handles these marker imports internally.
    "import/no-unresolved": ["error", { commonjs: true, ignore: ["^(server|client)-only$"] }],
    "import/no-cycle": ["error", { commonjs: true, disableScc: true }],
  },
}];

export default mvvmConfig;

