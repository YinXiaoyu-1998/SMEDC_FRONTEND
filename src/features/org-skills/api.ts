import {
  requestWebApi,
  requestWebApiResponse,
  WebApiError,
} from "@/api/client";
import {
  orgSkillsCreateResponseSchema,
  orgSkillsListResponseSchema,
  orgSkillsRemoveResponseSchema,
  orgSkillsReplaceResponseSchema,
  webApiRoutes,
  type OrgSkillsListResponse,
} from "@/api/generated/contract";

export type OrgSkill = OrgSkillsListResponse["skills"][number];
export const maxSkillZipBytes = webApiRoutes["orgSkills.create"].maxFileBytes;

export function listSkills(q: string, signal?: AbortSignal) {
  return requestWebApi(
    {
      ...webApiRoutes["orgSkills.list"],
      query: q === "" ? {} : { q },
      ...(signal === undefined ? {} : { signal }),
    },
    orgSkillsListResponseSchema,
  );
}

export function uploadSkill(
  file: File,
  csrfToken: string,
  current?: Pick<OrgSkill, "id" | "revision">,
) {
  const body = new FormData();
  body.append("file", file);
  const options = { body, csrfToken, handleForbiddenLocally: true };
  return current === undefined
    ? requestWebApi(
        { ...webApiRoutes["orgSkills.create"], ...options },
        orgSkillsCreateResponseSchema,
      )
    : requestWebApi(
        {
          ...webApiRoutes["orgSkills.replace"],
          ...options,
          params: { id: current.id },
          query: { revision: current.revision },
        },
        orgSkillsReplaceResponseSchema,
      );
}

export function removeSkill(
  { id, revision }: Pick<OrgSkill, "id" | "revision">,
  csrfToken: string,
) {
  return requestWebApi(
    {
      ...webApiRoutes["orgSkills.remove"],
      params: { id },
      query: { revision },
      csrfToken,
      handleForbiddenLocally: true,
    },
    orgSkillsRemoveResponseSchema,
  );
}

export async function downloadSkill(id: string) {
  const response = await requestWebApiResponse(
    {
      ...webApiRoutes["orgSkills.download"],
      params: { id },
      handleForbiddenLocally: true,
    },
    "application/zip",
  );
  const size = Number(response.headers.get("content-length"));
  const sha256 = response.headers.get("x-content-sha256") ?? "";
  const invalidDownload = () =>
    new WebApiError({
      status: response.status,
      code: "ORG_SKILL_DOWNLOAD_VERIFY_FAILED",
      message: "Invalid Skill ZIP download",
    });
  if (
    response.status !== 200 ||
    response.headers.get("content-type")?.split(";")[0] !== "application/zip" ||
    !Number.isSafeInteger(size) ||
    size <= 0 ||
    size > maxSkillZipBytes ||
    !/^[0-9a-f]{64}$/.test(sha256)
  ) {
    void response.body?.cancel().catch(() => undefined);
    throw invalidDownload();
  }
  // A replacement may have completed since the directory was read. Verify this response's revision.
  const blob = await response.blob();
  if (blob.size !== size) throw invalidDownload();
  const digest = new Uint8Array(
    await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()),
  );
  const hex = Array.from(digest, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  if (hex !== sha256) throw invalidDownload();
  return blob;
}
