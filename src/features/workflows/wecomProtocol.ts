import type {
  WorkflowsWecomRobotsBody,
  WorkflowsWecomRobotsResponse,
} from "@/api/generated/contract";
import {
  type WeComDelivery,
  type WorkflowCapability,
} from "@/features/workflows/model";
import {
  supportsMenuInstallation,
  versionAtLeast,
} from "@/features/workflows/menuDatasets";
export type WeComRobotResponse = WorkflowsWecomRobotsResponse;
export type WeComRobotOperation = WorkflowsWecomRobotsBody["operation"];
export type WeComRobot = WeComRobotResponse["robots"][number];
export type WeComRobotTarget = WeComRobot["targets"][number];

export const serverWeComSupported = (
  capability: WorkflowCapability | undefined,
): boolean => capability?.serverWecom === true;

export function serverWeComInstallationCompatible(installation: {
  readonly workflowPackageVersion: string;
  readonly launcherVersion: string;
}): boolean {
  return (
    versionAtLeast(installation.workflowPackageVersion, 1, 2, 0) &&
    supportsMenuInstallation(installation)
  );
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
