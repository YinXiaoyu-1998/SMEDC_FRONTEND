import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { AppProviders } from "@/app/AppProviders";
import { WeComConnectionsSection } from "@/features/integrations/WeComConnections";
import type {
  WeComRobot,
  WeComRobotOperation,
  WeComRobotResponse,
  WeComRobotTarget,
} from "@/features/workflows/wecomProtocol";
import { jsonResponse } from "@/test/http";
import { createTestQueryClient } from "@/test/renderApp";

const TARGET: WeComRobotTarget = {
  id: "binding-finance",
  displayName: "财务工作群",
  chatType: "group",
  state: "bound",
  textVerified: true,
  fileVerified: true,
};

const ROBOT: WeComRobot = {
  id: "robot-1",
  version: 3,
  displayName: "经营周报机器人",
  state: "online",
  checkedAt: "2026-01-01T00:00:00.000Z",
  targets: [TARGET],
};

function setupHandler(
  respond: (operation: WeComRobotOperation) => WeComRobotResponse,
) {
  const operations: WeComRobotOperation[] = [];
  const fetchMock = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (!url.endsWith("/workflows/wecom_robots"))
        throw new Error(`Unexpected request: ${url}`);
      const body = JSON.parse(String(init?.body)) as {
        enterpriseKey: string;
        operation: WeComRobotOperation;
      };
      expect(body.enterpriseKey).toBe("enterprise-1");
      operations.push(body.operation);
      return jsonResponse(respond(body.operation));
    },
  );
  vi.stubGlobal("fetch", fetchMock);
  return operations;
}

function renderConnections() {
  return render(
    <AppProviders queryClient={createTestQueryClient(null)}>
      <WeComConnectionsSection
        client={{ orgId: "org-1", csrfToken: "csrf-1" }}
        enterpriseKey="enterprise-1"
        enterpriseName="示例企业"
      />
    </AppProviders>,
  );
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

it.each(["online", "error"] as const)(
  "refreshes only the list while connecting and stops on %s",
  async (state) => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    try {
      let connecting = true;
      const operations = setupHandler(() => ({
        robots: [{ ...ROBOT, state: connecting ? "connecting" : state }],
      }));
      renderConnections();
      expect(await screen.findByText("正在连接")).toBeVisible();
      connecting = false;
      await act(() => vi.advanceTimersByTimeAsync(2_000));
      expect(
        await screen.findByText(state === "online" ? "在线" : "异常"),
      ).toBeVisible();
      await act(() => vi.advanceTimersByTimeAsync(6_000));
      expect(operations).toEqual([{ kind: "list" }, { kind: "list" }]);
    } finally {
      vi.useRealTimers();
    }
  },
);

it("reads the connection list without testing and connects a bot only after explicit replacement confirmation", async () => {
  let robots = [ROBOT];
  const operations = setupHandler((operation) => {
    if (operation.kind === "connect") {
      robots = [
        ...robots,
        {
          id: "robot-2",
          version: 1,
          displayName: "新周报机器人",
          state: "connecting",
          targets: [],
        },
      ];
    }
    return { robots };
  });
  renderConnections();

  const card = await screen.findByRole("article", {
    name: "经营周报机器人",
  });
  expect(within(card).getByText("在线")).toBeVisible();
  expect(within(card).getByText("财务工作群 · 群聊")).toBeVisible();
  expect(within(card).getAllByText("已验证").length).toBeGreaterThanOrEqual(2);
  expect(operations).toHaveLength(1);
  expect(operations[0]).toEqual({ kind: "list" });

  fireEvent.click(screen.getByRole("button", { name: "连接机器人" }));
  const dialog = within(
    screen.getByRole("dialog", { name: "连接企业微信机器人" }),
  );
  expect(dialog.getAllByRole("textbox")).toEqual([
    dialog.getByLabelText("备注名称"),
    dialog.getByLabelText(/Bot ID/),
  ]);
  expect(dialog.queryByText(/密钥只用于本次提交/)).not.toBeInTheDocument();
  fireEvent.change(dialog.getByLabelText("备注名称"), {
    target: { value: "新周报机器人" },
  });
  fireEvent.change(dialog.getByLabelText(/Bot ID/), {
    target: { value: "bot-new" },
  });
  fireEvent.change(dialog.getByLabelText(/Secret/), {
    target: { value: "top-secret-value" },
  });
  expect(dialog.getByRole("button", { name: "连接机器人" })).toBeDisabled();
  fireEvent.click(dialog.getByRole("checkbox", { name: /我确认使用此凭据/ }));
  expect(dialog.getByRole("button", { name: "连接机器人" })).toBeEnabled();
  fireEvent.click(dialog.getByRole("button", { name: "连接机器人" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(
    await screen.findByRole("article", { name: "新周报机器人" }),
  ).toBeVisible();
  const connect = operations[1];
  expect(connect).toMatchObject({
    kind: "connect",
    botId: "bot-new",
    displayName: "新周报机器人",
    secret: "top-secret-value",
  });
  expect(operations.filter(({ kind }) => kind === "test")).toHaveLength(0);
  expect(screen.queryByText("top-secret-value")).toBeNull();
  expect(JSON.stringify(localStorage)).not.toContain("top-secret-value");
  expect(document.cookie).not.toContain("top-secret-value");
});

it("pairs, confirms a pending target with its proof, tests delivery and revokes the binding", async () => {
  const pending: WeComRobotTarget = {
    id: "binding-pending",
    displayName: "财务工作群",
    chatType: "group",
    state: "pending",
    textVerified: false,
    fileVerified: false,
    checkedAt: "2026-01-01T00:00:00.000Z",
  };
  let robot: WeComRobot = { ...ROBOT, targets: [] };
  const operations = setupHandler((operation) => {
    switch (operation.kind) {
      case "pair":
        expect(operation).toEqual({
          kind: "pair",
          id: robot.id,
          version: robot.version,
          chatType: "group",
          displayName: "财务工作群",
        });
        robot = {
          ...robot,
          version: robot.version + 1,
          targets: [pending],
        };
        return {
          robots: [robot],
          code: "SMEDC-ABCD-1234",
          expiresAt: new Date(Date.now() + 600000).toISOString(),
        };
      case "confirm":
        expect(operation).toMatchObject({
          targetId: pending.id,
          proof: "054321",
        });
        robot = {
          ...robot,
          version: robot.version + 1,
          targets: [
            {
              ...pending,
              state: "bound",
            },
          ],
        };
        return { robots: [robot] };
      case "test":
        robot = {
          ...robot,
          version: robot.version + 1,
          targets: robot.targets.map((target) => ({
            ...target,
            textVerified: true,
            fileVerified: true,
          })),
        };
        return { robots: [robot] };
      case "revoke":
        robot = {
          ...robot,
          version: robot.version + 1,
          targets: robot.targets.map((target) => ({
            ...target,
            state: "revoked",
          })),
        };
        return { robots: [robot] };
      default:
        return { robots: [robot] };
    }
  });
  renderConnections();

  await screen.findByRole("article", { name: "经营周报机器人" });
  fireEvent.click(
    screen.getByRole("button", { name: "生成绑定码 经营周报机器人" }),
  );
  const pair = within(
    screen.getByRole("dialog", { name: "生成企业微信绑定码" }),
  );
  fireEvent.change(pair.getByLabelText("会话备注"), {
    target: { value: "财务工作群" },
  });
  expect(pair.queryByRole("checkbox")).toBeNull();
  expect(pair.getByRole("button", { name: "生成绑定码" })).toBeEnabled();
  fireEvent.click(pair.getByRole("button", { name: "生成绑定码" }));

  expect(
    await screen.findByText("绑定 SMEDC-ABCD-1234 自选6位数字"),
  ).toBeVisible();
  expect(screen.getByText("一次性绑定码")).toBeVisible();
  expect(screen.getByText(/有效期至|有效至/)).toBeVisible();
  expect(screen.getByText("待确认")).toBeVisible();

  fireEvent.click(screen.getByRole("button", { name: "确认绑定 财务工作群" }));
  const confirm = within(
    screen.getByRole("dialog", { name: "确认绑定企业微信会话" }),
  );
  const proof = confirm.getByLabelText("原会话中的 6 位数字");
  expect(proof).toHaveAttribute("type", "password");
  expect(proof).toHaveValue("");
  fireEvent.change(proof, { target: { value: "12345x" } });
  expect(confirm.getByRole("button", { name: "确认绑定" })).toBeDisabled();
  fireEvent.change(proof, { target: { value: "054321" } });
  fireEvent.click(confirm.getByRole("button", { name: "确认绑定" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  const testButton = await screen.findByRole("button", {
    name: "发送验证 财务工作群",
  });
  fireEvent.click(testButton);
  const test = within(
    screen.getByRole("dialog", { name: "发送无业务验证样例" }),
  );
  expect(test.getByText(/不会发送周报或任何企业数据/)).toBeVisible();
  fireEvent.click(test.getByRole("button", { name: "发送验证" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

  const card = screen.getByRole("article", { name: "经营周报机器人" });
  expect(within(card).getAllByText("已验证").length).toBeGreaterThanOrEqual(2);

  fireEvent.click(screen.getByRole("button", { name: "撤销绑定 财务工作群" }));
  const revoke = within(
    screen.getByRole("dialog", { name: "撤销企业微信会话绑定" }),
  );
  fireEvent.click(revoke.getByRole("button", { name: "撤销绑定" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(screen.getByText("已撤销")).toBeVisible();

  expect(operations.map(({ kind }) => kind)).toEqual([
    "list",
    "pair",
    "confirm",
    "test",
    "revoke",
  ]);
});

it("rotates the secret and confirms disable, enable and removal with the current version", async () => {
  let robot: WeComRobot = { ...ROBOT, state: "online" };
  let robots = [robot];
  const operations = setupHandler((operation) => {
    if ("id" in operation) expect(operation.id).toBe(robot.id);
    switch (operation.kind) {
      case "rotate":
        expect(operation.secret).toBe("rotated-secret");
        robot = { ...robot, version: robot.version + 1, state: "connecting" };
        break;
      case "disable":
        robot = { ...robot, version: robot.version + 1, state: "disabled" };
        break;
      case "enable":
        robot = { ...robot, version: robot.version + 1, state: "online" };
        break;
      case "remove":
        robots = [];
        return { robots: [] };
    }
    robots = [robot];
    return { robots };
  });
  renderConnections();
  await screen.findByRole("article", { name: "经营周报机器人" });

  fireEvent.click(
    screen.getByRole("button", { name: "轮换密钥 经营周报机器人" }),
  );
  const rotate = within(
    screen.getByRole("dialog", { name: "轮换企业微信机器人密钥" }),
  );
  fireEvent.change(rotate.getByLabelText(/新的 Secret/), {
    target: { value: "rotated-secret" },
  });
  const rotateButton = rotate.getByRole("button", { name: "轮换密钥" });
  expect(rotateButton).toBeDisabled();
  fireEvent.click(rotate.getByRole("checkbox", { name: /我确认已经更新/ }));
  fireEvent.click(rotateButton);
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(await screen.findByText("正在连接")).toBeVisible();
  expect(screen.queryByText("rotated-secret")).toBeNull();

  fireEvent.click(
    screen.getByRole("button", { name: "停用连接 经营周报机器人" }),
  );
  const disable = within(
    screen.getByRole("dialog", { name: "停用企业微信机器人连接" }),
  );
  fireEvent.click(disable.getByRole("button", { name: "停用连接" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(await screen.findByText("已停用")).toBeVisible();

  fireEvent.click(
    screen.getByRole("button", { name: "启用连接 经营周报机器人" }),
  );
  const enable = within(
    screen.getByRole("dialog", { name: "启用企业微信机器人连接" }),
  );
  fireEvent.click(enable.getByRole("button", { name: "启用连接" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(await screen.findByText("在线")).toBeVisible();

  fireEvent.click(
    screen.getByRole("button", { name: "移除连接 经营周报机器人" }),
  );
  const remove = within(
    screen.getByRole("dialog", { name: "移除企业微信机器人连接" }),
  );
  fireEvent.click(remove.getByRole("button", { name: "移除连接" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(await screen.findByText("尚未连接企业微信机器人。")).toBeVisible();

  expect(operations.map(({ kind }) => kind)).toEqual([
    "list",
    "rotate",
    "disable",
    "enable",
    "remove",
  ]);
});

it("renders the connection management in English as well", async () => {
  localStorage.setItem("smedc-locale", "en");
  setupHandler(() => ({ robots: [ROBOT] }));
  renderConnections();
  expect(
    await screen.findByRole("heading", { name: "WeCom connections" }),
  ).toBeVisible();
  expect(await screen.findByText("Online")).toBeVisible();
  expect(screen.getByRole("button", { name: "Connect bot" })).toBeVisible();
  expect(screen.getByText("Text verification")).toBeVisible();
});

it("keeps a rejected pairing unbound, clears the proof and uses the new version on retry", async () => {
  let robot: WeComRobot = {
    ...ROBOT,
    targets: [
      { ...TARGET, state: "pending", textVerified: false, fileVerified: false },
    ],
  };
  const operations = setupHandler((op) => {
    if (op.kind === "confirm") {
      const expired = robot.version === 4;
      robot = {
        ...robot,
        version: robot.version + 1,
        targets: [
          {
            ...robot.targets[0]!,
            state: expired ? "revoked" : "pending",
            reason: expired ? "PAIRING_EXPIRED" : "PROOF_MISMATCH",
          },
        ],
      };
    }
    return { robots: [robot] };
  });
  renderConnections();
  fireEvent.click(
    await screen.findByRole("button", { name: "确认绑定 财务工作群" }),
  );
  const dialog = within(screen.getByRole("dialog"));
  const input = dialog.getByLabelText("原会话中的 6 位数字");
  const submit = dialog.getByRole("button", { name: "确认绑定" });
  fireEvent.change(input, { target: { value: "654321" } });
  fireEvent.click(submit);
  expect(await dialog.findByRole("alert")).toHaveTextContent(/数字不匹配/);
  expect(input).toHaveValue("");
  expect(submit).toBeDisabled();
  fireEvent.change(input, { target: { value: "123456" } });
  fireEvent.click(submit);
  await waitFor(() =>
    expect(dialog.getByRole("alert")).toHaveTextContent(/绑定码已失效/),
  );
  expect(submit).toBeDisabled();
  expect(operations.slice(1)).toMatchObject([
    { version: 3, proof: "654321" },
    { version: 4, proof: "123456" },
  ]);
  fireEvent.click(dialog.getByRole("button", { name: "取消" }));
  expect(
    screen.queryByRole("button", { name: /确认绑定 财务工作群/ }),
  ).toBeNull();
  expect(screen.queryByText("已读取最新连接状态。")).toBeNull();
});

it("clears a failed credential immediately and discards all drafts on enterprise switch", async () => {
  const client = { orgId: "org-1", csrfToken: "csrf-1" };
  const cache = createTestQueryClient(null);
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body)) as {
        enterpriseKey: string;
        operation: WeComRobotOperation;
      };
      if (body.operation.kind === "rotate") throw new Error("network");
      return jsonResponse({
        robots: body.enterpriseKey === "enterprise-1" ? [ROBOT] : [],
      });
    }),
  );
  const panel = (enterpriseKey: string) => (
    <AppProviders queryClient={cache}>
      <WeComConnectionsSection
        client={client}
        enterpriseKey={enterpriseKey}
        enterpriseName={enterpriseKey}
      />
    </AppProviders>
  );
  const view = render(panel("enterprise-1"));
  fireEvent.click(
    await screen.findByRole("button", { name: "轮换密钥 经营周报机器人" }),
  );
  const dialog = within(screen.getByRole("dialog"));
  const secret = dialog.getByLabelText(/新的 Secret/);
  fireEvent.change(secret, { target: { value: "synthetic-value" } });
  fireEvent.click(dialog.getByRole("checkbox"));
  fireEvent.click(dialog.getByRole("button", { name: "轮换密钥" }));
  await dialog.findByRole("alert");
  expect(secret).toHaveValue("");
  fireEvent.change(secret, { target: { value: "draft" } });
  view.rerender(panel("enterprise-2"));
  expect(await screen.findByText("尚未连接企业微信机器人。")).toBeVisible();
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.queryByText("经营周报机器人")).toBeNull();
});

it.each([
  ["zh", "验证已过期，请重新发送验证"],
  ["en", "Verification expired. Send verification again."],
])(
  "explains expired verification in %s without sending a test",
  async (locale, message) => {
    localStorage.setItem("smedc-locale", locale);
    const operations = setupHandler(() => ({
      robots: [
        {
          ...ROBOT,
          targets: [
            { ...TARGET, fileVerified: false, reason: "VERIFICATION_EXPIRED" },
          ],
        },
      ],
    }));
    renderConnections();
    expect(await screen.findByText(message)).toBeVisible();
    expect(operations).toEqual([{ kind: "list" }]);
  },
);

it("验证发送前写入未知回执，继续查到最终结果且只申请一次", async () => {
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
  try {
    let sent = false;
    let complete = false;
    const operations = setupHandler((op) => {
      if (op.kind === "test") sent = true;
      const outcome: WeComRobotTarget = complete
        ? { ...TARGET, checkedAt: "2026-01-01T10:11:00.000Z" }
        : {
            ...TARGET,
            textVerified: false,
            fileVerified: false,
            ...(op.kind === "test"
              ? { checkedAt: "2026-01-01T10:09:00.000Z" }
              : {}),
            ...(sent && op.kind === "list"
              ? {
                  checkedAt: "2026-01-01T10:10:00.000Z",
                  reason: "text_unknown,file_unknown",
                }
              : {}),
          };
      return { robots: [{ ...ROBOT, targets: [outcome] }] };
    });
    renderConnections();
    fireEvent.click(
      await screen.findByRole("button", { name: "发送验证 财务工作群" }),
    );
    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: "发送验证",
      }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await act(() => vi.advanceTimersByTimeAsync(3000));
    await screen.findByText(/文字发送结果未知/);
    complete = true;
    await act(() => vi.advanceTimersByTimeAsync(3000));
    expect(
      (await screen.findAllByText("已验证")).length,
    ).toBeGreaterThanOrEqual(2);
    await act(() => vi.advanceTimersByTimeAsync(6000));
    expect(operations.map((o) => o.kind)).toEqual([
      "list",
      "test",
      "list",
      "list",
    ]);
  } finally {
    vi.useRealTimers();
  }
});
