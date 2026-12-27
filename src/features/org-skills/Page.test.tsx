import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHash, webcrypto } from "node:crypto";

import { employeeSession } from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";

const session = { ...employeeSession, canUseOrgSkills: true };
function unavailableWorkforce() {
  return jsonResponse(
    { error: { code: "NOT_FOUND", message: "Unavailable" } },
    404,
  );
}

const skillsUrl = "/api/web/v1/org-skills";
const now = "2026-12-10T02:23:00.000Z";
const shared = {
  id: "shared-id",
  name: "stock-check",
  description: "门店库存盘点",
  source: "organization",
  publisher: "李四",
  updatedAt: now,
  revision: "opaque/+ revision",
  canManage: true,
  size: 128,
  sha256: "a".repeat(64),
};
const official = {
  ...shared,
  id: "official-id",
  name: "purchase-review",
  description: "采购复核",
  source: "official",
  publisher: "企业智脑",
};

function showDirectory() {
  renderApp({ session, initialEntries: ["/org-skills"] });
}

function uploadFile(label: string) {
  const file = new File(["test zip"], "测试技能.zip", {
    type: "application/zip",
  });
  const input = screen.getByLabelText<HTMLInputElement>("技能 ZIP");
  fireEvent.change(input, { target: { files: [file] } });
  expect(screen.getByRole("button", { name: label })).toBeEnabled();
  // jsdom 的 files 替换不会更新原生 required 校验使用的 value。
  if (input.form === null) throw new Error("Missing upload form");
  fireEvent.submit(input.form);
  return file;
}

function checkMultipart(init: RequestInit | undefined, file: File) {
  expect(new Headers(init?.headers).get("x-csrf-token")).toBe(
    session.csrfToken,
  );
  expect(new Headers(init?.headers).get("content-type")).toBeNull();
  expect(init?.credentials).toBe("same-origin");
  expect(init?.body).toBeInstanceOf(FormData);
  expect((init?.body as FormData).get("file")).toBe(file);
}

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("共享技能", () => {
  it("旧会话没有入口，直接访问也不会请求目录", () => {
    const fetchMock = vi.fn<typeof fetch>(async () => unavailableWorkforce());
    vi.stubGlobal("fetch", fetchMock);
    renderApp({ session: employeeSession, initialEntries: ["/org-skills"] });

    expect(screen.queryByRole("link", { name: "共享技能" })).toBeNull();
    expect(screen.getByText("403")).toBeInTheDocument();
    expect(
      fetchMock.mock.calls.filter(
        ([url]) => !String(url).endsWith("/workforce/context"),
      ),
    ).toEqual([]);
  });

  it("员工可查找和下载两种来源，维护仅限服务端授权的共享条目", async () => {
    const zipBytes = new Uint8Array([0x50, 0x4b, 0x03, 0x04]);
    vi.stubGlobal("crypto", webcrypto);
    let downloadHash = "0".repeat(64);
    const createObjectURL = vi.fn<(blob: Blob) => string>(() => "blob:skill");
    const revokeObjectURL = vi.fn();
    const clickAnchor = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(function (this: HTMLAnchorElement) {
        expect(this.download).toBe("purchase-review.zip");
        expect(this.href).toBe("blob:skill");
      });
    vi.stubGlobal(
      "URL",
      class extends URL {
        static createObjectURL = createObjectURL;
        static revokeObjectURL = revokeObjectURL;
      },
    );
    const fetchMock = vi.fn<typeof fetch>(async (url) => {
      if (url === `${skillsUrl}/official-id/download`) {
        return new Response(zipBytes, {
          headers: {
            "content-type": "application/zip",
            "content-length": String(zipBytes.length),
            "x-content-sha256": downloadHash,
          },
        });
      }
      if (url === `${skillsUrl}?q=${encodeURIComponent("无匹配")}`) {
        return jsonResponse({ skills: [] });
      }
      return jsonResponse({
        skills: [
          shared,
          official,
          {
            ...shared,
            id: "locked-id",
            name: "sales-audit",
            description: "门店销售复核",
            canManage: false,
          },
        ],
      });
    });
    vi.stubGlobal("fetch", fetchMock);
    try {
      showDirectory();
      expect(screen.getByRole("link", { name: "共享技能" })).toHaveAttribute(
        "aria-current",
        "page",
      );
      await screen.findByText("门店库存盘点");
      expect(screen.getAllByText("组织共享")).toHaveLength(2);
      expect(screen.getByText("官方推荐")).toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: "替换 · purchase-review" }),
      ).toBeNull();
      expect(
        screen.queryByRole("button", { name: "撤下 · sales-audit" }),
      ).toBeNull();
      expect(
        screen.getByRole("button", { name: "替换 · stock-check" }),
      ).toBeEnabled();

      fireEvent.click(
        screen.getByRole("button", { name: "下载 ZIP · purchase-review" }),
      );
      expect(await screen.findByRole("alert")).toHaveTextContent(
        "下载内容未通过完整性校验",
      );
      expect(createObjectURL).not.toHaveBeenCalled();
      downloadHash = createHash("sha256").update(zipBytes).digest("hex");
      fireEvent.click(
        screen.getByRole("button", { name: "下载 ZIP · purchase-review" }),
      );
      await waitFor(() => expect(clickAnchor).toHaveBeenCalledOnce());
      const downloaded = createObjectURL.mock.calls[0]?.[0];
      expect(downloaded?.type).toBe("application/zip");
      expect(new Uint8Array(await downloaded!.arrayBuffer())).toEqual(zipBytes);
      await waitFor(
        () => expect(revokeObjectURL).toHaveBeenCalledWith("blob:skill"),
        { timeout: 1500 },
      );
      const downloadCall = fetchMock.mock.calls.find(
        ([url]) => url === `${skillsUrl}/official-id/download`,
      );
      expect(new Headers(downloadCall?.[1]?.headers).get("accept")).toBe(
        "application/zip",
      );

      fireEvent.change(screen.getByRole("searchbox"), {
        target: { value: "  无匹配  " },
      });
      fireEvent.click(screen.getByRole("button", { name: "搜索" }));
      await screen.findByText("没有找到符合搜索条件的技能。");
      fireEvent.click(screen.getByRole("button", { name: "清除搜索" }));
      await screen.findByText("门店库存盘点");
      fireEvent.click(screen.getByRole("button", { name: "English" }));
      expect(
        screen.getByRole("heading", { name: "Shared skills" }),
      ).toBeInTheDocument();
    } finally {
      clickAnchor.mockRestore();
    }
  });

  it("上传发送 ZIP 和 CSRF，显示校验细节并可用新 ZIP 重试", async () => {
    let valid = false;
    const fetchMock = vi.fn<typeof fetch>(async (url, init) => {
      if (String(url).endsWith("/workforce/context"))
        return unavailableWorkforce();
      if (init?.method === "POST") {
        if (valid) return jsonResponse({ skill: shared });
        return jsonResponse(
          {
            error: {
              code: "ORG_SKILL_LIMIT",
              message: "ZIP 包内至少有 501 个文件，最多允许 500 个文件",
            },
          },
          413,
        );
      }
      return jsonResponse({ skills: valid ? [shared] : [] });
    });
    vi.stubGlobal("fetch", fetchMock);
    showDirectory();
    await screen.findByText("本组织还没有共享技能。");
    expect(screen.queryByRole("search")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "上传技能" }));
    expect(screen.getByRole("button", { name: "上传并共享" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("技能 ZIP"), {
      target: { files: [new File([], "empty.zip")] },
    });
    expect(screen.getByRole("alert")).toHaveTextContent("所选文件为空");
    expect(screen.getByRole("button", { name: "上传并共享" })).toBeDisabled();
    const oversized = new File([], "大文件.zip");
    Object.defineProperty(oversized, "size", { value: 50_000_001 });
    fireEvent.change(screen.getByLabelText("技能 ZIP"), {
      target: { files: [oversized] },
    });
    expect(screen.getByRole("alert")).toHaveTextContent(
      "50,000,001 字节，上限为 50,000,000 字节",
    );
    expect(screen.getByRole("button", { name: "上传并共享" })).toBeDisabled();
    expect(
      fetchMock.mock.calls.some(
        ([url, init]) => String(url) === skillsUrl && init?.method === "POST",
      ),
    ).toBe(false);
    const file = uploadFile("上传并共享");
    const error = await screen.findByRole("alert");
    expect(error).toHaveTextContent("至少有 501 个文件，最多允许 500 个文件");
    expect(screen.getByRole("button", { name: "上传并共享" })).toBeDisabled();
    const call = fetchMock.mock.calls.find(
      ([url, init]) => String(url) === skillsUrl && init?.method === "POST",
    );
    expect(call?.[0]).toBe(skillsUrl);
    checkMultipart(call?.[1], file);

    valid = true;
    uploadFile("上传并共享");
    await screen.findByText("格式校验通过，技能已共享。");
    fireEvent.click(screen.getByRole("button", { name: "关闭提示" }));
    expect(screen.queryByText("格式校验通过，技能已共享。")).toBeNull();
    expect(
      await screen.findByRole("heading", { name: shared.name }),
    ).toBeVisible();
  });

  it("撤下结果未知时刷新目录，阻止重复确认", async () => {
    const fetchMock = vi.fn<typeof fetch>(async (url, init) => {
      if (String(url).endsWith("/workforce/context"))
        return unavailableWorkforce();
      if (init?.method === "DELETE") throw new TypeError("network");
      return jsonResponse({ skills: [shared] });
    });
    vi.stubGlobal("fetch", fetchMock);
    showDirectory();
    fireEvent.click(
      await screen.findByRole("button", { name: "撤下 · stock-check" }),
    );
    const confirm = await screen.findByRole("button", { name: "确认撤下" });
    fireEvent.click(confirm);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "未能确认操作结果",
    );
    expect(confirm).toBeDisabled();
    fireEvent.click(confirm);
    expect(
      fetchMock.mock.calls.filter(([, init]) => init?.method === "DELETE"),
    ).toHaveLength(1);
    expect(fetchMock.mock.calls.at(-1)?.[1]?.method).toBe("GET");
  });

  it("同名冲突停留在上传弹窗并显示服务端提示", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(async (_url, init) =>
        init?.method === "POST"
          ? jsonResponse(
              {
                error: {
                  code: "ORG_SKILL_CONFLICT",
                  message: "技能名称 stock-check 已使用",
                },
              },
              409,
            )
          : jsonResponse({ skills: [shared] }),
      ),
    );
    showDirectory();
    fireEvent.click(screen.getByRole("button", { name: "上传技能" }));
    uploadFile("上传并共享");
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("技能名称 stock-check 已使用");
    expect(screen.getByRole("dialog", { name: "上传技能" })).toBeVisible();
  });

  it("替换与撤下提交所见版本；冲突后必须重新确认", async () => {
    const updated = {
      ...shared,
      revision: "updated-revision",
      description: "最新盘点说明",
      updatedAt: "2026-12-10T02:25:00.000Z",
    };
    let current = shared;
    let removed = false;
    const fetchMock = vi.fn<typeof fetch>(async (url, init) => {
      if (String(url).endsWith("/workforce/context"))
        return unavailableWorkforce();
      if (init?.method === "POST") {
        current = updated;
        return jsonResponse(
          { error: { code: "ORG_SKILL_CONFLICT", message: "技能包已更新" } },
          409,
        );
      }
      if (init?.method === "DELETE") {
        removed = true;
        return jsonResponse({ removed: true });
      }
      const q =
        new URL(String(url), "http://localhost").searchParams.get("q") ?? "";
      return jsonResponse({
        skills:
          !removed &&
          (current.description.includes(q) || current.name.includes(q))
            ? [current]
            : [],
      });
    });
    vi.stubGlobal("fetch", fetchMock);
    showDirectory();
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "库存" },
    });
    fireEvent.click(screen.getByRole("button", { name: "搜索" }));
    const replace = await screen.findByRole("button", {
      name: "替换 · stock-check",
    });
    fireEvent.click(replace);
    const file = uploadFile("确认替换");
    const drawer = screen.getByRole("dialog", { name: "替换技能包" });
    expect(await within(drawer).findByRole("alert")).toHaveTextContent(
      "条目已发生变化",
    );
    expect(
      within(drawer).getByRole("button", { name: "确认替换" }),
    ).toBeDisabled();
    expect(await within(drawer).findByText("最新盘点说明")).toBeVisible();
    const replaceCall = fetchMock.mock.calls.find(
      ([url, init]) =>
        String(url).startsWith(skillsUrl + "/") && init?.method === "POST",
    );
    const replaceUrl = new URL(String(replaceCall?.[0]), "https://smedc.local");
    expect(replaceUrl.pathname).toBe(`${skillsUrl}/shared-id`);
    expect(replaceUrl.searchParams.get("revision")).toBe(shared.revision);
    checkMultipart(replaceCall?.[1], file);

    fireEvent.click(within(drawer).getByRole("button", { name: "取消" }));
    await screen.findByText("最新盘点说明");
    const remove = screen.getByRole("button", { name: "撤下 · stock-check" });
    fireEvent.click(remove);
    const dialog = await screen.findByRole("dialog", { name: "撤下共享技能" });
    fireEvent.click(within(dialog).getByRole("button", { name: "取消" }));
    expect(
      fetchMock.mock.calls.some(([, init]) => init?.method === "DELETE"),
    ).toBe(false);

    fireEvent.click(remove);
    fireEvent.click(await screen.findByRole("button", { name: "确认撤下" }));
    await screen.findByText("技能已撤下。");
    const removeCall = fetchMock.mock.calls.find(
      ([, init]) => init?.method === "DELETE",
    );
    expect(removeCall?.[0]).toBe(
      `${skillsUrl}/shared-id?revision=updated-revision`,
    );
    expect(new Headers(removeCall?.[1]?.headers).get("x-csrf-token")).toBe(
      session.csrfToken,
    );
    await screen.findByText("没有找到符合搜索条件的技能。");
    fireEvent.click(screen.getByRole("button", { name: "清除搜索" }));
    await screen.findByText("本组织还没有共享技能。");
  });
});
