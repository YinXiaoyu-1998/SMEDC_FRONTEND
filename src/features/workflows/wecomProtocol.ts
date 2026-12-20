import { z } from "zod";

import { WebApiError } from "@/api/client";
import {
  workflowsGetEnterpriseWorkflowResponseSchema,
  workflowsGetWorkflowStatusResponseSchema,
  workflowsListEnterpriseWorkflowsResponseSchema,
  workflowsPrepareEnterpriseWorkflowChangeResponseSchema,
} from "@/api/generated/contract";
import {
  isWeComDiscoveryFresh,
  sameWeComTarget,
  type WeComDelivery,
  type WeComDiscovery,
  type WeComHandoff,
  type WeComTarget,
  type WorkflowCapability,
  type WorkflowConfiguration,
  type WorkflowListResponse,
  type WorkflowPrepareResponse,
  type WorkflowRun,
  type WorkflowStatus,
  type WorkflowView,
} from "@/features/workflows/model";
import { versionAtLeast } from "@/features/workflows/menuDatasets";

/**
 * #456 的固定协议尚未进入本地生成契约。这里只局部描述新增字段，
 * 并把它们从基础响应里剥离后继续用生成 schema 校验原字段。
 * 主负责人同步契约后可以整体删除这个模块。
 */
export const wecomRobotsPath = "/api/web/v1/orgs/:orgId/workflows/wecom_robots";

export const SERVER_WECOM_PACKAGE_VERSION = "1.2.0";
export const SERVER_WECOM_LAUNCHER_VERSION = "0.34.0";

export const serverWeComSupported = (
  capability: WorkflowCapability | undefined,
): boolean => capability?.serverWecom === true;

export function serverWeComInstallationCompatible(installation: {
  readonly workflowPackageVersion: string;
  readonly launcherVersion: string;
}): boolean {
  return (
    versionAtLeast(installation.workflowPackageVersion, 1, 2, 0) &&
    versionAtLeast(installation.launcherVersion, 0, 34, 0)
  );
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function invalidResponse(cause: unknown): WebApiError {
  return new WebApiError({
    status: 200,
    code: "INVALID_RESPONSE",
    message: "服务器响应与接口契约不一致",
    cause,
  });
}

function parseWith<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) throw invalidResponse(result.error);
  return result.data;
}

const capabilityExtensionSchema = z.object({
  serverWecom: z.boolean().optional(),
});

const weComDiscoveryViewSchema = z.object({
  discoveredAt: z.string(),
  bots: z.array(
    z.object({
      botId: z.string(),
      displayName: z.string(),
      targets: z.array(
        z.object({
          chatId: z.string(),
          chatType: z.enum(["single", "group"]),
          displayName: z.string(),
        }),
      ),
    }),
  ),
  installationId: z.string(),
  deviceAlias: z.string(),
});

const weComDeliveryExtensionSchema = z.object({
  mode: z.enum(["host", "server"]).optional(),
  effectiveFrom: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

const weComDeliveryValueSchema = z.object({
  enabled: z.boolean(),
  botId: z.string().optional(),
  targets: z.array(
    z.object({
      chatId: z.string(),
      chatType: z.enum(["single", "group"]),
    }),
  ),
  mode: z.enum(["host", "server"]).optional(),
  effectiveFrom: z.string().optional(),
});

const weComDeliveryImpactSchema = z.object({
  before: weComDeliveryValueSchema.nullable(),
  after: weComDeliveryValueSchema.nullable(),
  discovery: weComDiscoveryViewSchema.nullable(),
});

export const weComHandoffPartSchema = z.strictObject({
  chatId: z.string(),
  chatType: z.enum(["group", "single"]),
  part: z.enum(["message", "attachment"]),
  state: z.enum(["pending", "confirmed", "failed", "unknown", "blocked"]),
  reason: z.string().optional(),
  actionId: z.string().optional(),
});

export const weComHandoffSchema = z.strictObject({
  state: z.enum([
    "pending",
    "accepted",
    "confirmed",
    "partial",
    "unknown",
    "blocked",
  ]),
  artifactHash: z.string().optional(),
  parts: z.array(weComHandoffPartSchema),
});

export const wecomRobotTargetSchema = z.strictObject({
  id: z.string(),
  displayName: z.string(),
  chatType: z.enum(["group", "single"]),
  storeNames: z.array(z.string()),
  state: z.enum(["pending", "bound", "revoked"]),
  textVerified: z.boolean(),
  fileVerified: z.boolean(),
  checkedAt: z.string().optional(),
  reason: z.string().optional(),
  proof: z.string().optional(),
});

export const wecomRobotSchema = z.strictObject({
  id: z.string(),
  version: z.number().int(),
  displayName: z.string(),
  state: z.enum(["connecting", "online", "offline", "disabled", "error"]),
  reason: z.string().optional(),
  checkedAt: z.string().optional(),
  targets: z.array(wecomRobotTargetSchema),
});

export const wecomRobotResponseSchema = z.strictObject({
  robots: z.array(wecomRobotSchema),
  code: z.string().optional(),
  expiresAt: z.string().optional(),
});

export type WeComRobotTarget = z.infer<typeof wecomRobotTargetSchema>;
export type WeComRobot = z.infer<typeof wecomRobotSchema>;
export type WeComRobotResponse = z.infer<typeof wecomRobotResponseSchema>;

const robotId = z.string().min(1);
const robotVersion = z.number().int();

export const wecomRobotOperationSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("list") }),
  z.strictObject({
    kind: z.literal("connect"),
    botId: z.string().min(1),
    secret: z.string().min(1),
    displayName: z.string().min(1),
  }),
  z.strictObject({
    kind: z.literal("rotate"),
    id: robotId,
    version: robotVersion,
    secret: z.string().min(1),
  }),
  z.strictObject({
    kind: z.literal("disable"),
    id: robotId,
    version: robotVersion,
  }),
  z.strictObject({
    kind: z.literal("enable"),
    id: robotId,
    version: robotVersion,
  }),
  z.strictObject({
    kind: z.literal("remove"),
    id: robotId,
    version: robotVersion,
  }),
  z.strictObject({
    kind: z.literal("pair"),
    id: robotId,
    version: robotVersion,
    chatType: z.enum(["group", "single"]),
    displayName: z.string().min(1),
    storeNames: z.array(z.string().min(1)).min(1),
  }),
  z.strictObject({
    kind: z.literal("confirm"),
    id: robotId,
    version: robotVersion,
    targetId: z.string().min(1),
    proof: z.string().optional(),
  }),
  z.strictObject({
    kind: z.literal("revoke"),
    id: robotId,
    version: robotVersion,
    targetId: z.string().min(1),
  }),
  z.strictObject({
    kind: z.literal("test"),
    id: robotId,
    version: robotVersion,
    targetId: z.string().min(1),
  }),
]);

export type WeComRobotOperation = z.infer<typeof wecomRobotOperationSchema>;

export const wecomRobotRequestSchema = z.strictObject({
  enterpriseKey: z.string().min(1),
  operation: wecomRobotOperationSchema,
});

export type WeComRobotRequest = z.infer<typeof wecomRobotRequestSchema>;

/**
 * 从响应副本里移除 #456 新增字段，让本地生成的原 schema 继续校验未变的部分。
 * 仅处理固定协议列举的字段；不会改动运行 mode 等其他同名字段。
 */
export function stripWecomExtensions(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripWecomExtensions);
  const record = asRecord(value);
  if (record === undefined) return value;

  const next: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(record)) {
    if (
      key === "serverWecom" ||
      key === "serverWecomDiscovery" ||
      key === "wecomHandoff"
    )
      continue;
    if (key === "wecomDelivery") {
      const delivery = asRecord(child);
      if (delivery !== undefined) {
        const rest = { ...delivery };
        delete rest.mode;
        delete rest.effectiveFrom;
        next[key] = stripWecomExtensions(rest);
        continue;
      }
    }
    // wecomDeliveryImpact.before / after 直接承载发送配置，字段不在 wecomDelivery 键下。
    if (key === "wecomDeliveryImpact") {
      const impact = asRecord(child);
      if (impact !== undefined) {
        const rest = { ...impact };
        for (const side of ["before", "after"] as const) {
          const delivery = asRecord(rest[side]);
          if (delivery === undefined) continue;
          const copy = { ...delivery };
          delete copy.mode;
          delete copy.effectiveFrom;
          rest[side] = copy;
        }
        next[key] = stripWecomExtensions(rest);
        continue;
      }
    }
    next[key] = stripWecomExtensions(child);
  }
  return next;
}

function capabilityExtras(rawCapability: unknown): { serverWecom?: boolean } {
  const parsed = parseWith(
    capabilityExtensionSchema,
    asRecord(rawCapability) ?? {},
  );
  return parsed.serverWecom === undefined
    ? {}
    : { serverWecom: parsed.serverWecom };
}

function withWecomDeliveryExtensions(
  configuration: WorkflowConfiguration | null,
  rawConfiguration: unknown,
): WorkflowConfiguration | null {
  if (configuration === null || configuration.type !== "weekly-business-report")
    return configuration;
  const rawDelivery = asRecord(asRecord(rawConfiguration)?.wecomDelivery);
  if (rawDelivery === undefined || configuration.wecomDelivery === undefined)
    return configuration;

  const extension = parseWith(weComDeliveryExtensionSchema, rawDelivery);
  if (extension.mode === undefined && extension.effectiveFrom === undefined)
    return configuration;

  return {
    ...configuration,
    wecomDelivery: {
      ...configuration.wecomDelivery,
      ...(extension.mode === undefined ? {} : { mode: extension.mode }),
      ...(extension.effectiveFrom === undefined
        ? {}
        : { effectiveFrom: extension.effectiveFrom }),
    },
  };
}

function serverDiscoveryFromRaw(
  raw: Record<string, unknown>,
): WeComDiscovery | null | undefined {
  if (!("serverWecomDiscovery" in raw)) return undefined;
  if (raw.serverWecomDiscovery === undefined) return undefined;
  return parseWith(
    weComDiscoveryViewSchema.nullable(),
    raw.serverWecomDiscovery,
  ) as WeComDiscovery | null;
}

function enrichView(base: WorkflowView, raw: unknown): WorkflowView {
  const rawRecord = asRecord(raw) ?? {};
  const serverDiscovery = serverDiscoveryFromRaw(rawRecord);
  return {
    ...base,
    capability: {
      ...base.capability,
      ...capabilityExtras(rawRecord.capability),
    },
    configuration: withWecomDeliveryExtensions(
      base.configuration,
      rawRecord.configuration,
    ),
    ...(serverDiscovery === undefined
      ? {}
      : { serverWecomDiscovery: serverDiscovery }),
  };
}

export function parseWorkflowViewResponse(raw: unknown): WorkflowView {
  const base = parseWith(
    workflowsGetEnterpriseWorkflowResponseSchema,
    stripWecomExtensions(raw),
  ) as unknown as WorkflowView;
  return enrichView(base, raw);
}

export function parseWorkflowListResponse(raw: unknown): WorkflowListResponse {
  const base = parseWith(
    workflowsListEnterpriseWorkflowsResponseSchema,
    stripWecomExtensions(raw),
  ) as unknown as WorkflowListResponse;
  const rawRecord = asRecord(raw) ?? {};
  const rawWorkflows = Array.isArray(rawRecord.workflows)
    ? rawRecord.workflows
    : [];
  return {
    ...base,
    capability: {
      ...base.capability,
      ...capabilityExtras(rawRecord.capability),
    },
    workflows: base.workflows.map((workflow, index) =>
      enrichView(workflow, rawWorkflows[index]),
    ),
  };
}

function enrichRun(base: WorkflowRun, raw: unknown): WorkflowRun {
  const rawRecord = asRecord(raw) ?? {};
  const rawSnapshot = asRecord(rawRecord.snapshot);
  const snapshotConfiguration = withWecomDeliveryExtensions(
    base.snapshot.configuration,
    rawSnapshot?.configuration,
  );
  const handoff =
    rawRecord.wecomHandoff === undefined
      ? undefined
      : parseWith(weComHandoffSchema, rawRecord.wecomHandoff);

  return {
    ...base,
    snapshot: {
      ...base.snapshot,
      configuration:
        snapshotConfiguration ??
        (base.snapshot.configuration as WorkflowConfiguration),
    },
    ...(handoff === undefined ? {} : { wecomHandoff: handoff as WeComHandoff }),
  };
}

export function parseWorkflowStatusResponse(raw: unknown): WorkflowStatus {
  const base = parseWith(
    workflowsGetWorkflowStatusResponseSchema,
    stripWecomExtensions(raw),
  ) as unknown as WorkflowStatus;
  const rawRecord = asRecord(raw) ?? {};
  const rawRuns = Array.isArray(rawRecord.runs) ? rawRecord.runs : [];
  const serverDiscovery = serverDiscoveryFromRaw(rawRecord);
  return {
    ...base,
    capability: {
      ...base.capability,
      ...capabilityExtras(rawRecord.capability),
    },
    configuration: withWecomDeliveryExtensions(
      base.configuration,
      rawRecord.configuration,
    ),
    runs: base.runs.map((run, index) => enrichRun(run, rawRuns[index])),
    ...(serverDiscovery === undefined
      ? {}
      : { serverWecomDiscovery: serverDiscovery }),
  };
}

export function parseWorkflowPrepareResponse(
  raw: unknown,
): WorkflowPrepareResponse {
  const base = parseWith(
    workflowsPrepareEnterpriseWorkflowChangeResponseSchema,
    stripWecomExtensions(raw),
  ) as unknown as WorkflowPrepareResponse;
  const rawImpact = asRecord(raw)?.wecomDeliveryImpact;
  if (rawImpact === undefined) return base;
  return {
    ...base,
    wecomDeliveryImpact: parseWith(weComDeliveryImpactSchema, rawImpact),
  };
}

export function parseWecomRobotResponse(raw: unknown): WeComRobotResponse {
  return parseWith(wecomRobotResponseSchema, raw);
}

export function isMondayDate(value: string | undefined | null): boolean {
  if (value == null || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (year === undefined || month === undefined || day === undefined)
    return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day &&
    date.getUTCDay() === 1
  );
}

export function wecomDeliveryMode(delivery: WeComDelivery): "host" | "server" {
  return delivery.mode === "server" ? "server" : "host";
}

const MAX_SERVER_WECOM_TARGETS = 20;

/**
 * 新选项必须来自当前 serverWecomDiscovery 且已验证。
 * 与 host 的既有规则一致：已保存且未新增的目标不再因为候选刷新而被阻断，
 * 让管理员可以移除失效项后保存，或继续编辑同一已保存配置。
 */
export function serverWeComDeliveryAvailable(
  delivery: WeComDelivery,
  discovery: WeComDiscovery | null | undefined,
  previous?: WeComDelivery,
): boolean {
  if (!delivery.enabled) return true;
  if (wecomDeliveryMode(delivery) !== "server") return false;
  if (
    delivery.botId === undefined ||
    delivery.targets.length === 0 ||
    delivery.targets.length > MAX_SERVER_WECOM_TARGETS ||
    !isMondayDate(delivery.effectiveFrom)
  )
    return false;
  if (discovery == null || !isWeComDiscoveryFresh(discovery)) return false;
  const bot = discovery.bots.find(
    (candidate) => candidate.botId === delivery.botId,
  );
  if (bot === undefined) return false;

  const sameServerBot =
    previous !== undefined &&
    previous.enabled &&
    wecomDeliveryMode(previous) === "server" &&
    previous.botId === delivery.botId;
  const targetsToVerify = sameServerBot
    ? delivery.targets.filter(
        (target) =>
          !previous.targets.some((saved) => sameWeComTarget(saved, target)),
      )
    : delivery.targets;
  return targetsToVerify.every((target: WeComTarget) =>
    bot.targets.some((candidate) => sameWeComTarget(candidate, target)),
  );
}
