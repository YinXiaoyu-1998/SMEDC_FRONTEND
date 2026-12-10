import { requestWebApi, requestWebApiResponse } from "@/api/client";
import {
  orgSkillsCreateResponseSchema,
  orgSkillsListResponseSchema,
  orgSkillsRemoveResponseSchema,
  orgSkillsReplaceResponseSchema,
  webApiRoutes,
  type OrgSkillsListResponse,
} from "@/api/generated/contract";

export type OrgSkill = OrgSkillsListResponse["skills"][number];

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
  return response.blob();
}
