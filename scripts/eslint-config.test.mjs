import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

import config from "../eslint.config.js";

const cwd = process.cwd();
const eslint = new ESLint({
  cwd,
  overrideConfigFile: true,
  overrideConfig: config,
});

async function storageMessages(filePath, code) {
  const [result] = await eslint.lintText(code, { filePath });
  expect(result.fatalErrorCount).toBe(0);
  return result.messages.filter(
    (message) => message.ruleId === "local/no-browser-storage",
  );
}

describe("ESLint 浏览器存储规则", () => {
  it.each([
    [
      "裸全局 localStorage",
      "src/probe.ts",
      'localStorage.setItem("token", "secret");',
    ],
    [
      "window.sessionStorage",
      "src/probe.ts",
      'window.sessionStorage.setItem("draft", "x");',
    ],
    [
      "globalThis 下标访问",
      "src/probe.ts",
      'globalThis["localStorage"].getItem("token");',
    ],
    [
      "Reflect.get 静态访问",
      "src/probe.ts",
      'Reflect.get(globalThis, "sessionStorage").setItem("draft", "x");',
    ],
    ["JS 文件同样生效", "src/probe.js", "window.localStorage.clear();"],
  ])("拒绝 %s", async (_name, filePath, code) => {
    await expect(storageMessages(filePath, code)).resolves.toHaveLength(1);
  });

  it.each([
    [
      "interface 属性",
      "src/probe.ts",
      "interface Adapter { localStorage: Storage; sessionStorage: Storage }",
    ],
    [
      "业务对象同名属性",
      "src/probe.ts",
      'const adapter = { localStorage: memory, sessionStorage: memory }; adapter.localStorage.getItem("key");',
    ],
    [
      "局部同名变量",
      "src/probe.ts",
      'const localStorage = memory; localStorage.setItem("key", "value");',
    ],
    [
      "局部 window 对象",
      "src/probe.ts",
      "function read(window: { localStorage: Storage }) { return window.localStorage; }",
    ],
    [
      "非全局对象成员",
      "src/probe.ts",
      'const adapter = { localStorage: memory }; Reflect.get(adapter, "sessionStorage");',
    ],
    ["动态 Reflect.get 键", "src/probe.ts", "Reflect.get(globalThis, key);"],
  ])("允许 %s", async (_name, filePath, code) => {
    await expect(storageMessages(filePath, code)).resolves.toHaveLength(0);
  });

  it("保留测试文件例外", async () => {
    await expect(
      storageMessages("src/ui/probe.test.ts", "localStorage.clear();"),
    ).resolves.toHaveLength(0);
  });

  it("保留语言偏好例外", async () => {
    await expect(
      storageMessages(
        "src/i18n/text.ts",
        'globalThis.localStorage.setItem("smedc-locale", "en");',
      ),
    ).resolves.toHaveLength(0);
  });
});
