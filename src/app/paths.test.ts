import { describe, expect, it } from "vitest";

import {
  appPaths,
  buildLoginPath,
  resolveLoginTarget,
  isInspectionSectionPath,
  isOperationsSectionPath,
  isSupplyChainSectionPath,
  resolveHomePath,
  resolveOperationsPath,
  sanitizeNextPath,
} from "@/app/paths";
import {
  adminSession,
  employeeSession,
  inspectionViewerSession,
  operationsLeadSession,
  storeProfileReaderSession,
  templateMaintainerSession,
} from "@/test/fixtures";

describe("next 参数校验", () => {
  it("接受已知站内路径", () => {
    expect(sanitizeNextPath("/ledger")).toBe("/ledger");
    expect(sanitizeNextPath("/admin/org-1/permissions")).toBe(
      "/admin/org-1/permissions",
    );
    expect(sanitizeNextPath("/admin/org-1/workflows")).toBe(
      "/admin/org-1/workflows",
    );
    expect(sanitizeNextPath("/admin/org-1/workflows/ent-1")).toBe(
      "/admin/org-1/workflows/ent-1",
    );
    expect(sanitizeNextPath("/ledger?page=2")).toBe("/ledger?page=2");
    expect(sanitizeNextPath("/ledger/")).toBe("/ledger");
    expect(sanitizeNextPath("/inspections")).toBe("/inspections");
    expect(sanitizeNextPath("/inspections?date=2026-11-23")).toBe(
      "/inspections?date=2026-11-23",
    );
    expect(sanitizeNextPath("/inspections/templates")).toBe(
      "/inspections/templates",
    );
    expect(sanitizeNextPath("/inspections/templates/")).toBe(
      "/inspections/templates",
    );
    expect(sanitizeNextPath("/shelf-life")).toBe("/shelf-life");
    expect(sanitizeNextPath("/shelf-life?q=egg")).toBe("/shelf-life?q=egg");
    expect(sanitizeNextPath("/shelf-life/")).toBe("/shelf-life");
  });

  it("第三方接入的企业深链可在管理员登录后恢复", () => {
    const url = appPaths.integration("org-1", "甲 乙");
    expect(sanitizeNextPath(appPaths.integrations("org-1"))).toBe(
      "/admin/org-1/integrations",
    );
    expect(resolveLoginTarget(adminSession, url)).toBe(
      "/admin/org-1/integrations/%E7%94%B2%20%E4%B9%99",
    );
    expect(resolveLoginTarget(employeeSession, url)).toBe(
      resolveHomePath(employeeSession),
    );
    expect(sanitizeNextPath(url + "/extra")).toBeNull();
  });
  it("拒绝站外与未知路径", () => {
    expect(sanitizeNextPath(null)).toBeNull();
    expect(sanitizeNextPath("")).toBeNull();
    expect(sanitizeNextPath("https://example.com")).toBeNull();
    expect(sanitizeNextPath("//example.com/ledger")).toBeNull();
    expect(sanitizeNextPath("/\\example.com")).toBeNull();
    expect(sanitizeNextPath("/login")).toBeNull();
    expect(sanitizeNextPath("/nope")).toBeNull();
    expect(sanitizeNextPath("javascript:alert(1)")).toBeNull();
    expect(sanitizeNextPath("/admin/x/workflows/ent/extra")).toBeNull();
    expect(sanitizeNextPath("/inspections/unknown")).toBeNull();
    expect(sanitizeNextPath("/shelf-life/unknown")).toBeNull();
  });

  it("把当前路径编码进登录地址", () => {
    expect(buildLoginPath("/admin/org-1/workflows")).toBe(
      "/login?next=%2Fadmin%2Forg-1%2Fworkflows",
    );
  });
});

describe("业务段判断", () => {
  it("企业经营只包含巡检旧路径", () => {
    expect(isInspectionSectionPath("/inspections")).toBe(true);
    expect(isInspectionSectionPath("/inspections/templates")).toBe(true);
    expect(isInspectionSectionPath("/ledger")).toBe(false);
  });

  it("供应链包含台账下载中心与保质期管理", () => {
    expect(isSupplyChainSectionPath("/ledger")).toBe(true);
    expect(isSupplyChainSectionPath("/shelf-life")).toBe(true);
    expect(isSupplyChainSectionPath("/inspections")).toBe(false);
  });
});

describe("角色首页", () => {
  it("管理员进入权限设置", () => {
    expect(resolveHomePath(adminSession)).toBe("/admin/org-1/permissions");
  });

  it("员工进入台账下载中心", () => {
    expect(resolveHomePath(employeeSession)).toBe("/ledger");
  });

  it("有巡检能力的员工进入巡检", () => {
    expect(resolveHomePath(inspectionViewerSession)).toBe("/inspections");
  });

  it("仅模板维护账号进入巡检模板", () => {
    expect(resolveHomePath(templateMaintainerSession)).toBe(
      "/inspections/templates",
    );
  });
});

describe("门店资料路径", () => {
  it("资料页是已知站内路径，可保留查询参数", () => {
    expect(sanitizeNextPath("/store-profiles")).toBe("/store-profiles");
    expect(sanitizeNextPath("/store-profiles/")).toBe("/store-profiles");
    expect(sanitizeNextPath("/store-profiles?store=a")).toBe(
      "/store-profiles?store=a",
    );
    expect(sanitizeNextPath("/store-profiles/unknown")).toBeNull();
  });

  it("企业经营段同时覆盖巡检两页与门店资料", () => {
    expect(isOperationsSectionPath("/inspections")).toBe(true);
    expect(isOperationsSectionPath("/inspections/templates")).toBe(true);
    expect(isOperationsSectionPath("/store-profiles")).toBe(true);
    expect(isOperationsSectionPath("/store-profiles/")).toBe(true);
    expect(isOperationsSectionPath("/ledger")).toBe(false);
    // 巡检判断保持原语义，不被资料路径扩大
    expect(isInspectionSectionPath("/store-profiles")).toBe(false);
  });

  it("一级落地页按能力选择：巡检优先，其次门店资料", () => {
    expect(resolveOperationsPath(inspectionViewerSession)).toBe("/inspections");
    expect(resolveOperationsPath(templateMaintainerSession)).toBe(
      "/inspections/templates",
    );
    expect(resolveOperationsPath(storeProfileReaderSession)).toBe(
      "/store-profiles",
    );
    expect(resolveOperationsPath(operationsLeadSession)).toBe("/inspections");
    expect(resolveOperationsPath(employeeSession)).toBeNull();
    expect(resolveHomePath(storeProfileReaderSession)).toBe("/store-profiles");
  });
});
