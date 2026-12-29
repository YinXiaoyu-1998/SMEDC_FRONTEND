import {
  fireEvent,
  render,
  screen,
  within,
  waitFor,
} from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";
import { Review } from "./Review";
import { readPaint } from "./chartPaint";

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});
describe("design review, isolated from business actions", () => {
  it("switches the original and the candidate, including downloadable assets", () => {
    render(<Review />);
    const mark = () => screen.getByRole("link", { name: "下载标志" });
    expect(mark()).toHaveAttribute("href", "./kit/seahorse.png");
    fireEvent.click(screen.getByRole("button", { name: "对照原版" }));
    expect(mark()).toHaveAttribute("href", "./kit/original.png");
    fireEvent.click(screen.getByRole("button", { name: "切换明暗" }));
    expect(document.documentElement.dataset.scheme).toBe("dark");
    fireEvent.click(screen.getByRole("button", { name: "切换语言" }));
    expect(
      screen.getByRole("heading", { name: "Brand & color" }),
    ).toBeVisible();
  });
  it("keeps the draft and returns focus on cancel, without a network request", async () => {
    window.history.replaceState(null, "", "#forms");
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    render(<Review />);
    const trigger = screen.getByRole("button", { name: "核对变更" });
    fireEvent.click(trigger);
    expect(screen.getByText("请填写员工姓名")).toBeVisible();
    fireEvent.change(screen.getByLabelText("员工姓名"), {
      target: { value: "林晓" },
    });
    trigger.focus();
    fireEvent.click(trigger);
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/林晓/)).toBeVisible();
    fireEvent.click(within(dialog).getByRole("button", { name: "取消" }));
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(screen.getByLabelText("员工姓名")).toHaveValue("林晓");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("previews invitation delivery without sending a request", async () => {
    window.history.replaceState(null, "", "#tables");
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    render(<Review />);
    const table = within(screen.getByRole("table", { name: "账号邀请" }));
    expect(table.getByText("发送失败")).toBeVisible();
    const resend = table.getByRole("button", { name: "重发邮件" });
    fireEvent.click(resend);
    expect(resend).toHaveAttribute("aria-busy", "true");
    expect(
      await table.findByText("已提交发送", {}, { timeout: 3000 }),
    ).toBeVisible();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("detects paint or legend changes but ignores the surrounding panel", () => {
    const area = document.createElement("section");
    area.innerHTML =
      '<svg><circle style="fill:#e5484d;stroke:#c89b18"/></svg><i class="swatch" style="background:#087f86"></i>';
    document.body.append(area);
    try {
      const before = readPaint(document);
      expect(before).toHaveLength(2);
      area.style.background = "#ff8441";
      expect(readPaint(document)).toEqual(before);
      area.querySelector("circle")!.style.fill = "#ffffff";
      expect(readPaint(document)[0]).not.toEqual(before[0]);
      area.querySelector("i")!.style.background = "#ffffff";
      expect(readPaint(document)[1]).not.toEqual(before[1]);
    } finally {
      area.remove();
    }
  });
});
