import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { sessionQueryKey } from "@/api/session";
import { appPaths } from "@/app/paths";
import { workflowQueryKeys } from "@/features/workflows/api";
import { createWorkflowApi } from "@/features/workflows/testFixtures";
import { adminSession } from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";

const first = { enterpriseKey: "first", enterpriseName: "云杉餐饮" };
const second = { enterpriseKey: "second", enterpriseName: "海棠食堂" };
const directory = appPaths.directory("org-1");
const integrations = appPaths.integrations("org-1");
const workflows = appPaths.workflows("org-1");

function setup(path = directory) {
  const enterprises = [first, second];
  const api = createWorkflowApi({ enterprises, views: [] });
  const directoryReads: string[] = [];
  vi.stubGlobal(
    "fetch",
    async (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input).endsWith("/list_directory")) {
        const { enterpriseKey } = JSON.parse(String(init?.body)) as {
          enterpriseKey: string;
        };
        directoryReads.push(enterpriseKey);
        return jsonResponse({
          enterpriseKey,
          enterpriseName: enterprises.find(
            (e) => e.enterpriseKey === enterpriseKey,
          )?.enterpriseName,
          stores: [],
          departments: [],
        });
      }
      if (String(input).endsWith("/list_employees"))
        return jsonResponse({
          employees: [],
          access: "none",
          nextCursor: null,
        });
      return api.fetchMock(input, init);
    },
  );
  const app = renderApp({ session: adminSession, initialEntries: [path] });
  return { ...app, enterprises, directoryReads, calls: api.calls };
}

afterEach(() => vi.unstubAllGlobals());

const picker = () => screen.findByRole("combobox", { name: "业务企业" });
const choose = (element: HTMLElement, value: string) =>
  fireEvent.change(element, { target: { value } });

it("uses only explicit choices across the directory, integrations and workflow editor, respecting history and deep links", async () => {
  const { router, directoryReads } = setup();
  await screen.findByText(first.enterpriseName);
  fireEvent.click(screen.getByRole("link", { name: "第三方接入" }));
  expect(await picker()).toHaveValue("");
  choose(await picker(), "second");
  await waitFor(() =>
    expect(router.state.location.pathname).toBe(integrations + "/second"),
  );
  expect(router.state.historyAction).toBe("PUSH");
  await act(() => router.navigate(-1));
  expect(await picker()).toHaveValue("");
  await act(() => router.navigate(1));
  expect(await picker()).toHaveValue("second");

  fireEvent.click(screen.getByRole("link", { name: "企业资料" }));
  await waitFor(() => expect(directoryReads).toEqual(["first", "second"]));
  choose(screen.getByLabelText("当前业务企业"), "first");
  await act(() => router.navigate(workflows + "?task=weekly-business-report"));
  expect(await picker()).toHaveValue("first");
  expect(router.state.location.pathname).toBe(workflows + "/first");
  expect(router.state.historyAction).toBe("REPLACE");
  choose(await picker(), "second");
  await waitFor(() =>
    expect(router.state.location.pathname).toBe(workflows + "/second"),
  );
  expect(router.state.location.search).toBe("?task=weekly-business-report");

  await act(() => router.navigate(integrations + "/first"));
  expect(await picker()).toHaveValue("first");
  await act(() => router.navigate(integrations + "/missing"));
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "当前账号无法管理这家业务企业",
  );
  await act(() => router.navigate(directory));
  await waitFor(() =>
    expect(screen.getByLabelText("当前业务企业")).toHaveValue("second"),
  );
});

it("checks the new permission response before reusing a cached choice, even with the same display name", async () => {
  const { router, enterprises, calls, directoryReads } = setup(integrations);
  choose(await picker(), "second");
  await waitFor(() =>
    expect(router.state.location.pathname).toBe(integrations + "/second"),
  );
  enterprises[1] = { ...second, enterpriseKey: "different" };
  const before = calls.length;
  await act(() => router.navigate(workflows));
  expect(await picker()).toHaveValue("");
  expect(
    calls
      .slice(before)
      .some((call) => call.url.endsWith("/list_enterprise_workflows")),
  ).toBe(false);
  await act(() => router.navigate(directory));
  await screen.findByText(second.enterpriseName);
  expect(screen.getByLabelText("当前业务企业")).toHaveValue("");
  expect(directoryReads).toEqual([]);
});

it.each([
  {
    ...adminSession,
    identity: { ...adminSession.identity, userAccountId: "other" },
  },
  { ...adminSession, csrfToken: "another-session" },
  { ...adminSession, identity: { ...adminSession.identity, orgId: "other" } },
  { ...adminSession, canManageSettings: false },
])(
  "resets the choice on account, login, organization or management capability change %#",
  async (session) => {
    const { router, queryClient } = setup();
    await screen.findByText(first.enterpriseName);
    choose(screen.getByLabelText("当前业务企业"), "second");
    await act(async () => {
      queryClient.setQueryData(sessionQueryKey, session);
    });
    if (!session.canManageSettings || session.identity.orgId !== "org-1") {
      await screen.findByText("403");
      await act(async () => {
        queryClient.setQueryData(sessionQueryKey, adminSession);
      });
    }
    await waitFor(() =>
      expect(screen.getByLabelText("当前业务企业")).toHaveValue("first"),
    );
    await act(() => router.navigate(workflows));
    expect(await picker()).toHaveValue("");
  },
);

it("pins the current draft across authorization and session refreshes, and remembers a switch only after confirmation", async () => {
  const { queryClient, router } = setup();
  await screen.findByText(first.enterpriseName);
  const select = screen.getByLabelText("当前业务企业");
  choose(select, "second");
  fireEvent.click(screen.getByRole("button", { name: "门店目录" }));
  fireEvent.click(await screen.findByRole("button", { name: "新增门店" }));
  const name = screen.getByLabelText(/新门店名称/);
  fireEvent.change(name, { target: { value: "门店草稿" } });
  await act(async () => {
    queryClient.setQueryData(sessionQueryKey, {
      ...adminSession,
      canReadInspections: true,
    });
    queryClient.setQueryData(workflowQueryKeys.enterprises("org-1"), {
      authorizationVersion: "2",
      enterprises: [second, first],
    });
  });
  choose(select, "first");
  fireEvent.click(await screen.findByRole("button", { name: "保留草稿" }));
  expect(name).toHaveValue("门店草稿");
  expect(select).toHaveValue("second");
  await act(() => router.navigate(integrations));
  fireEvent.click(await screen.findByRole("button", { name: "放弃更改" }));
  await waitFor(() =>
    expect(router.state.location.pathname).toBe(integrations + "/second"),
  );
});

it("suspends a draft when its enterprise disappears instead of switching it to the only remaining option", async () => {
  const { queryClient } = setup();
  await screen.findByText(first.enterpriseName);
  const select = screen.getByLabelText("当前业务企业");
  choose(select, "second");
  fireEvent.click(screen.getByRole("button", { name: "门店目录" }));
  fireEvent.click(await screen.findByRole("button", { name: "新增门店" }));
  fireEvent.change(screen.getByLabelText(/新门店名称/), {
    target: { value: "门店草稿" },
  });
  const refresh = async (enterprises: (typeof first)[]) => {
    await act(async () => {
      queryClient.setQueryData(workflowQueryKeys.enterprises("org-1"), {
        authorizationVersion: "2",
        enterprises,
      });
    });
  };
  await refresh([first]);
  await waitFor(() => expect(select).toHaveValue(""));
  expect(screen.queryByRole("dialog")).toBeNull();
  await refresh([first, second]);
  expect(await screen.findByLabelText(/新门店名称/)).toHaveValue("门店草稿");
  expect(select).toHaveValue("second");
});
