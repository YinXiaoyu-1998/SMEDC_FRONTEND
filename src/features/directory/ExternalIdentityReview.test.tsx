import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { adminSession } from "@/test/fixtures";
import { jsonResponse } from "@/test/http";
import { renderApp } from "@/test/renderApp";

const enterpriseKey = "enterprise-1";
const storeId = "06ba07b2-59bf-49ab-be19-6f50b8443a79";
const employeeUid = "d10c23ac-ed82-42b1-9462-aeb7865c13eb";
const departmentId = "23bb5483-6eb4-4d12-86a3-96ba7596f506";
const identityId = "adfca1ad-8e77-4d90-9d0f-eca08c99b0d6";

afterEach(() => vi.unstubAllGlobals());

function directoryFixture() {
  const employee = {
    employeeUid,
    departmentId: null,
    departmentName: null,
    incomplete: true,
    suggestedDepartmentId: departmentId,
    thirdPartyEmployeeIds: { lecai: "000482" },
    name: "示例员工",
    scope: { ownership: "store", storeId, storeName: "一号店" },
    status: "active",
    version: "1",
  };
  const conflictIssue = {
    id: identityId,
    version: "1",
    name: "新员工",
    externalId: "000483",
    reason: "ambiguous",
    days: 7,
    employeeUid: null,
  };
  const submitted: unknown[] = [];
  const resolver = vi.fn(() => jsonResponse({ employeeUid }));
  const identityReader = vi.fn(() => jsonResponse({ issues: [conflictIssue] }));
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const body = JSON.parse(String(init?.body ?? "{}"));
      if (url.endsWith("/permissions/enterprises"))
        return jsonResponse({
          authorizationVersion: "1",
          enterprises: [{ enterpriseKey, enterpriseName: "示例企业" }],
        });
      if (url.endsWith("/directory/list_directory"))
        return jsonResponse({
          enterpriseKey,
          enterpriseName: "示例企业",
          stores: [
            { storeId, name: "一号店", status: "confirmed", version: "0" },
          ],
          departments: [
            { departmentId, name: "前厅", status: "active", version: "0" },
          ],
        });
      if (url.endsWith("/directory/list_employees")) {
        submitted.push(body);
        return jsonResponse({
          employees: [employee],
          access: "all",
          nextCursor: null,
        });
      }
      if (url.endsWith("/directory/update_employee")) {
        submitted.push(body);
        return jsonResponse({ employeeUid, version: "2" });
      }
      if (url.endsWith("/directory/list_identity_issues"))
        return identityReader();
      if (url.endsWith("/directory/resolve_identity")) {
        submitted.push(body);
        return resolver();
      }
      if (url.endsWith("/workforce/query")) return jsonResponse({}, 404);
      return jsonResponse({}, 500);
    }),
  );
  return { submitted, resolver, identityReader, conflictIssue };
}

it("opens pending profiles using the filter and keeps their UID when completing the department", async () => {
  const { submitted } = directoryFixture();
  renderApp({
    session: adminSession,
    initialEntries: ["/admin/org-1/directory"],
  });
  const filter = await screen.findByRole("checkbox", { name: "仅待补全" });
  fireEvent.click(filter);
  await waitFor(() =>
    expect(submitted).toContainEqual(
      expect.objectContaining({
        includeIncomplete: true,
        incompleteOnly: true,
      }),
    ),
  );
  expect(await screen.findByText("本页 1 人待补全")).toBeVisible();
  fireEvent.click(await screen.findByRole("button", { name: "编辑" }));
  expect(screen.getByText("000482")).toBeVisible();
  const drawer = within(screen.getByRole("dialog", { name: "编辑员工" }));
  expect(drawer.getByText(/根据乐才考勤，建议选择「前厅」/)).toBeVisible();
  expect(drawer.getByText(/请先补全部门/)).toBeVisible();
  expect(
    drawer.queryByRole("region", { name: "打卡身份" }),
  ).not.toBeInTheDocument();
  fireEvent.change(drawer.getByLabelText(/部门/), {
    target: { value: departmentId },
  });
  fireEvent.click(screen.getByRole("button", { name: "保存" }));
  await waitFor(() =>
    expect(submitted).toContainEqual(
      expect.objectContaining({
        employeeUid,
        departmentId,
        expectedVersion: "1",
      }),
    ),
  );
});

it("confirms the visible impact with the latest version and blocks a second stale correction", async () => {
  const { submitted, resolver, identityReader, conflictIssue } =
    directoryFixture();
  resolver.mockReturnValueOnce(
    jsonResponse(
      { error: { code: "DIRECTORY_CONFLICT", message: "Changed" } },
      409,
    ),
  );
  renderApp({
    session: adminSession,
    initialEntries: [
      "/admin/org-1/directory?tab=identity&enterprise=enterprise-1&store=" +
        storeId,
    ],
  });
  fireEvent.click(await screen.findByRole("button", { name: "核对关联" }));
  const select = await screen.findByLabelText(/关联员工/);
  fireEvent.change(select, { target: { value: "new" } });
  identityReader.mockReturnValue(
    jsonResponse({ issues: [{ ...conflictIssue, version: "2", days: 8 }] }),
  );
  fireEvent.click(screen.getByRole("button", { name: "预览影响" }));
  const confirm = within(
    await screen.findByRole("dialog", { name: "确认更正乐才身份" }),
  );
  expect(confirm.getByText("可见影响店日 · 8")).toBeVisible();
  expect(resolver).not.toHaveBeenCalled();
  const save = confirm.getByRole("button", { name: "保存关联" });
  fireEvent.click(save);
  await waitFor(() => expect(save).toBeDisabled());
  expect(submitted).toContainEqual({
    enterpriseKey,
    storeId,
    id: identityId,
    expectedVersion: "2",
    employeeUid: null,
  });
  expect(resolver).toHaveBeenCalledTimes(1);
});

it("previews a source name change and confirms the existing UID without creating an employee", async () => {
  const { submitted, resolver, identityReader, conflictIssue } =
    directoryFixture();
  const changed = {
    ...conflictIssue,
    name: "更新后的来源姓名",
    reason: "changed",
    employeeUid,
  };
  identityReader.mockImplementation(() => jsonResponse({ issues: [changed] }));
  renderApp({
    session: adminSession,
    initialEntries: [
      "/admin/org-1/directory?tab=identity&enterprise=enterprise-1&store=" +
        storeId,
    ],
  });
  fireEvent.click(await screen.findByRole("button", { name: "核对关联" }));
  const option = await screen.findByRole("option", { name: "确认仍为此员工" });
  fireEvent.change(screen.getByLabelText("关联员工"), {
    target: { value: (option as HTMLOptionElement).value },
  });
  identityReader.mockImplementation(() =>
    jsonResponse({ issues: [{ ...changed, version: "2", days: 3 }] }),
  );
  fireEvent.click(screen.getByRole("button", { name: "预览影响" }));
  const confirm = within(
    await screen.findByRole("dialog", { name: "确认更正乐才身份" }),
  );
  expect(confirm.getByText("可见影响店日 · 3")).toBeVisible();
  expect(confirm.getByText(/确认仍为此员工/)).toHaveTextContent(employeeUid);
  expect(resolver).not.toHaveBeenCalled();
  fireEvent.click(confirm.getByRole("button", { name: "保存关联" }));
  await screen.findByText("已保存身份关联。");
  expect(submitted).toContainEqual({
    enterpriseKey,
    storeId,
    id: identityId,
    expectedVersion: "2",
    employeeUid,
  });
  expect(resolver).toHaveBeenCalledTimes(1);
});
