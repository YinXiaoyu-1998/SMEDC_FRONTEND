import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { adminSession, employeeSession } from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";

type FetchFunction = (
  input: RequestInfo | URL,
  init?: RequestInit,
) => Promise<Response>;

function fillCredentials(email: string, password: string) {
  fireEvent.change(screen.getByLabelText("邮箱"), {
    target: { value: email },
  });
  fireEvent.change(screen.getByLabelText("密码"), {
    target: { value: password },
  });
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe("登录表单", () => {
  it("提交前校验邮箱格式与密码长度", () => {
    renderApp({ session: null, initialEntries: ["/login"] });

    fireEvent.click(screen.getByRole("button", { name: "登录" }));

    expect(screen.getByText("请输入邮箱")).toBeInTheDocument();
    expect(screen.getByText("请输入密码")).toBeInTheDocument();

    fillCredentials("not-an-email", "a".repeat(129));
    fireEvent.click(screen.getByRole("button", { name: "登录" }));

    expect(screen.getByText("请输入有效的邮箱地址")).toBeInTheDocument();
    expect(screen.getByText("密码长度不能超过 128 个字符")).toBeInTheDocument();
  });

  it("已注册的首位管理员可使用 128 个 Unicode 码点的密码登录", async () => {
    const password = "𠀋".repeat(128);
    const fetchMock = vi.fn<FetchFunction>(async () =>
      jsonResponse(adminSession),
    );
    vi.stubGlobal("fetch", fetchMock);
    const { router } = renderApp({ session: null, initialEntries: ["/login"] });
    fillCredentials("owner@example.com", password);
    fireEvent.click(screen.getByRole("button", { name: "登录" }));
    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/admin/org-1/permissions");
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringMatching(/^\/api\/web\/v1\/session(?:\?|$)/),
        expect.objectContaining({
          body: JSON.stringify({ email: "owner@example.com", password }),
        }),
      );
    });
  });

  it("请求中按钮禁用并保留文案，失败时显示统一错误", async () => {
    let resolveRequest: ((response: Response) => void) | null = null;
    const fetchMock = vi.fn<FetchFunction>(
      () =>
        new Promise<Response>((resolve) => {
          resolveRequest = resolve;
        }),
    );
    vi.stubGlobal("fetch", fetchMock);

    renderApp({ session: null, initialEntries: ["/login"] });
    fillCredentials("zhangsan@example.com", "secret-123");

    fireEvent.click(screen.getByRole("button", { name: "登录" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());

    const submit = screen.getByRole("button", { name: "登录" });
    expect(submit).toBeDisabled();
    expect(submit).toHaveAttribute("aria-busy", "true");
    expect(submit).toHaveTextContent("登录");
    expect(screen.getByTestId("button-spinner")).toBeInTheDocument();

    await act(async () => {
      resolveRequest?.(
        jsonResponse(
          {
            error: {
              code: "BROWSER_INVALID_CREDENTIALS",
              message: "凭据无效",
            },
          },
          401,
        ),
      );
    });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        "邮箱或密码不正确，请重试",
      );
    });

    const idleSubmit = screen.getByRole("button", { name: "登录" });
    expect(idleSubmit).not.toBeDisabled();
    expect(idleSubmit).not.toHaveAttribute("aria-busy");
  });

  it("正确密码但账号尚未激活时展示共享激活卡片", async () => {
    const fetchMock = vi.fn<FetchFunction>(async () =>
      jsonResponse(
        {
          error: {
            code: "ACCOUNT_NOT_ACTIVATED",
            message: "账号尚未激活",
          },
        },
        403,
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const { container } = renderApp({
      session: null,
      initialEntries: ["/login"],
    });
    fillCredentials("pending@example.com", "secret-123");
    fireEvent.click(screen.getByRole("button", { name: "登录" }));

    expect(
      await screen.findByRole("heading", { name: "您的账号尚未激活" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("激活后，请重新登录");
    expect(screen.getByRole("link", { name: "返回登录" })).toHaveAttribute(
      "href",
      "/login",
    );
    expect(
      screen.getByRole("heading", {
        name: "激活，购买服务及技术支持请联系",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("殷啸宇")).toBeInTheDocument();
    expect(screen.getByText(/电话\/微信：/)).toBeInTheDocument();
    expect(screen.getByText(/微信同号/)).toBeInTheDocument();
    expect(screen.getByText(/邮箱：/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "18514577162" })).toHaveAttribute(
      "href",
      "tel:18514577162",
    );
    expect(
      screen.getByRole("link", { name: "consyinxy@gmail.com" }),
    ).toHaveAttribute("href", "mailto:consyinxy@gmail.com");
    expect(screen.queryByRole("button", { name: "登录" })).toBeNull();
    expect(
      fetchMock.mock.calls.filter(([, init]) => init?.method === "POST"),
    ).toHaveLength(1);

    const mutedBrand = container.querySelector('[data-tone="muted"]');
    expect(mutedBrand).not.toBeNull();
    const brandImage = mutedBrand?.querySelector("img");
    expect(brandImage).toHaveAttribute("src", "/brand/smedc-seahorse.png");
    expect(brandImage).toHaveAttribute("alt", "");

    fireEvent.click(screen.getByRole("button", { name: "English" }));
    expect(
      screen.getByRole("heading", {
        name: "Your account is not activated yet",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to sign in" }),
    ).toHaveAttribute("href", "/login");
    expect(
      screen.getByRole("heading", {
        name: "Contact us for activation, purchases, and technical support",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Phone\/WeChat:/)).toBeInTheDocument();
    expect(screen.getByText(/Same number on WeChat/)).toBeInTheDocument();
    expect(screen.getByText(/Email:/)).toBeInTheDocument();
  });

  it("登录成功后跳转到 next 指定的站内路径", async () => {
    const fetchMock = vi.fn<FetchFunction>(async () =>
      jsonResponse(adminSession),
    );
    vi.stubGlobal("fetch", fetchMock);

    const { router } = renderApp({
      session: null,
      initialEntries: ["/login?next=%2Fadmin%2Forg-1%2Fworkflows"],
    });
    fillCredentials("zhangsan@example.com", "secret-123");

    fireEvent.click(screen.getByRole("button", { name: "登录" }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/admin/org-1/workflows");
    });
  });

  it.each([
    {
      scenario: "换组织管理员登录",
      session: adminSession,
      previousPath: "/admin/org-previous/permissions",
      homePath: "/admin/org-1/permissions",
    },
    {
      scenario: "普通员工登录",
      session: employeeSession,
      previousPath: "/admin/org-1/permissions",
      homePath: "/ledger",
    },
  ])(
    "$scenario后跳过旧管理页，进入当前账号首页",
    async ({ session, previousPath, homePath }) => {
      vi.stubGlobal(
        "fetch",
        vi.fn<FetchFunction>(async () => jsonResponse(session)),
      );
      const { router } = renderApp({
        session: null,
        initialEntries: [previousPath],
      });
      await screen.findByRole("heading", { name: "登录企业智脑" });
      expect(
        new URLSearchParams(router.state.location.search).get("next"),
      ).toBe(previousPath);
      fillCredentials(session.identity.email, "secret-123");
      fireEvent.click(screen.getByRole("button", { name: "登录" }));
      await waitFor(() => {
        expect(router.state.location.pathname).toBe(homePath);
      });
    },
  );

  it("登录成功后忽略站外 next，按角色跳转", async () => {
    const fetchMock = vi.fn<FetchFunction>(async () =>
      jsonResponse(adminSession),
    );
    vi.stubGlobal("fetch", fetchMock);

    const { router } = renderApp({
      session: null,
      initialEntries: ["/login?next=https%3A%2F%2Fevil.example%2Fsteal"],
    });
    fillCredentials("zhangsan@example.com", "secret-123");

    fireEvent.click(screen.getByRole("button", { name: "登录" }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/admin/org-1/permissions");
    });
  });
});

it("关闭注册时不展示无效入口，密码离开输入区后重新隐藏", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      jsonResponse(
        { error: { code: "REGISTRATION_UNAVAILABLE", message: "disabled" } },
        503,
      ),
    ),
  );
  renderApp({ session: null, initialEntries: ["/login"] });
  const password = screen.getByLabelText("密码");
  password.focus();
  fireEvent.click(screen.getByRole("button", { name: "显示密码" }));
  expect(password).toHaveAttribute("type", "text");
  act(() => screen.getByLabelText("邮箱").focus());
  await waitFor(() => expect(password).toHaveAttribute("type", "password"));
  expect(screen.queryByRole("link", { name: "注册并创建企业" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "登录" }));
  expect(screen.getByLabelText("邮箱")).toHaveFocus();
  fillCredentials("example@example.com", "pass");
  expect(screen.queryByRole("alert")).toBeNull();
});
