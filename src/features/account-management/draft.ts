import { accountEmailSchema, type CreateAccount } from "./api";

export type AccountDraft = {
  readonly email: string;
  readonly role: CreateAccount["role"] | "";
  readonly clearance: string;
};

export const clearanceLevels = [0, 1, 2, 3];

/** 只有邮箱、角色和密级都有效时才生成可提交载荷。 */
export function accountDraftPayload(
  draft: AccountDraft,
): Omit<CreateAccount, "expectedVersion"> | null {
  const email = draft.email.trim();
  const role = draft.role;
  const clearance = clearanceLevels.find(
    (level) => String(level) === draft.clearance,
  );
  if (
    !accountEmailSchema.safeParse(email).success ||
    role === "" ||
    clearance === undefined
  ) {
    return null;
  }
  return { email, role, clearance };
}
