// 由 npm run contract:sync 生成，禁止手改
// 契约来源：YinXiaoyu-1998/SME_DATA_CENTER packages/web-api-contract/contract.json
// 同步 ref 与内容 hash 见 contract/ref.json；重新生成：npm run contract:sync -- --ref <sha>

import { z } from "zod";

export type WebApiHttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface WebApiRouteMeta {
  readonly method: WebApiHttpMethod;
  readonly path: string;
  readonly auth: string;
  readonly errors: readonly string[];
  readonly summary: string;
  readonly maxFileBytes?: number;
}

export const webApiPrefix = "/api/web/v1";

export const contractVersion = 1;

export const bDirectoryCreateEmployeeSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rDirectoryGetEmployeeSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rDirectoryListDirectorySchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rDirectoryListDirectorySchema1Schema = z
  .string()
  .regex(new RegExp("^(0|[1-9]\\d*)$"));

export const bDirectoryListEmployeesSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rDirectoryListEmployeesSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rDirectoryListIdentityIssuesSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bDirectoryManageDepartmentSchema0Schema = z
  .string()
  .min(1)
  .max(255);

export const bDirectoryManageDepartmentSchema1Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bDirectoryManageDepartmentSchema2Schema = z
  .string()
  .regex(new RegExp("^(0|[1-9]\\d*)$"));

export const bDirectoryManageStoreSchema0Schema = z.string().min(1).max(255);

export const bDirectoryManageStoreSchema1Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bDirectoryManageStoreSchema2Schema = z
  .string()
  .regex(new RegExp("^(0|[1-9]\\d*)$"));

export const bDirectoryResolveIdentitySchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bDirectoryUpdateEmployeeSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const qInspectionsContextSchema0Schema = z.string().min(1).max(4096);

export const qInspectionsContextSchema1Schema = z.number().int().min(1).max(50);

export const qInspectionsContextSchema2Schema = z.string().min(1).max(128);

export const qInspectionsContextSchema3Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const qInspectionsContextSchema4Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rInspectionsContextSchema1Schema = z.string().min(1).max(128);

export const rInspectionsContextSchema2Schema = z.string().min(1).max(255);

export const rInspectionsContextSchema3Schema = z.boolean();

export const rInspectionsContextSchema4Schema = z.boolean();

export const rInspectionsContextSchema5Schema = z.boolean();

export const rInspectionsContextSchema6Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rInspectionsContextSchema0Schema = z.union([
  z.strictObject({
    kind: z.literal("enterprise"),
    enterpriseKey: rInspectionsContextSchema1Schema,
    enterpriseName: rInspectionsContextSchema2Schema,
    canReadInspections: rInspectionsContextSchema3Schema,
    canFillInspections: rInspectionsContextSchema4Schema,
    canManageInspectionTemplates: rInspectionsContextSchema5Schema,
  }),
  z.strictObject({
    kind: z.literal("store"),
    enterpriseKey: rInspectionsContextSchema1Schema,
    enterpriseName: rInspectionsContextSchema2Schema,
    canReadInspections: rInspectionsContextSchema3Schema,
    canFillInspections: rInspectionsContextSchema4Schema,
    canManageInspectionTemplates: rInspectionsContextSchema5Schema,
    storeId: rInspectionsContextSchema6Schema,
    officialName: z.string().min(1).max(255),
    retired: z.boolean(),
  }),
]);

export const rInspectionsDaySchema1Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rInspectionsDaySchema2Schema = z
  .number()
  .int()
  .min(1)
  .max(9007199254740991);

export const rInspectionsDaySchema3Schema = z.string().max(120);

export const rInspectionsDaySchema4Schema = z.enum([
  "store",
  "employee",
  "department",
]);

export const rInspectionsDaySchema0Schema = z.union([
  z.strictObject({
    kind: z.literal("template"),
    templateId: rInspectionsDaySchema1Schema,
    templateVersionId: rInspectionsDaySchema1Schema,
    activeRevision: rInspectionsDaySchema2Schema,
    title: rInspectionsDaySchema3Schema,
    targetType: rInspectionsDaySchema4Schema,
  }),
  z.strictObject({
    sheetId: rInspectionsDaySchema1Schema,
    templateVersionId: rInspectionsDaySchema1Schema,
    sheetRevision: rInspectionsDaySchema2Schema,
    templateId: rInspectionsDaySchema1Schema,
    templateTitle: rInspectionsDaySchema3Schema,
    targetType: rInspectionsDaySchema4Schema,
    targetId: rInspectionsDaySchema1Schema,
    targetName: z.string().min(1).max(255),
    progress: z.enum(["unfilled", "incomplete", "complete"]),
    scoreSummary: z
      .strictObject({
        earnedTenths: z.number().int().min(0).max(2400000000),
        maxTenths: z.number().int().min(0).max(2400000000),
        scoredCount: z.number().int().min(0).max(2400),
        scoreCount: z.number().int().min(1).max(2400),
        rate: z.union([z.number().min(0).max(1), z.null()]),
      })
      .optional(),
    kind: z.literal("sheet"),
  }),
]);

export const bInspectionsPatchesSchema2Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bInspectionsPatchesSchema4Schema = z.union([
  z.number().int().min(0).max(1000000),
  z.string().min(1).max(4000),
]);

export const bInspectionsPatchesSchema5Schema = z
  .number()
  .int()
  .min(0)
  .max(9007199254740991);

export const bInspectionsPatchesSchema6Schema = z
  .array(bInspectionsPatchesSchema2Schema)
  .max(20);

export const bInspectionsPatchesSchema3Schema = z.union([
  z.strictObject({
    componentId: bInspectionsPatchesSchema2Schema,
    op: z.literal("fill"),
    value: bInspectionsPatchesSchema4Schema,
  }),
  z.strictObject({
    componentId: bInspectionsPatchesSchema2Schema,
    expectedComponentRevision: bInspectionsPatchesSchema5Schema,
    op: z.literal("set"),
    value: bInspectionsPatchesSchema4Schema,
  }),
  z.strictObject({
    componentId: bInspectionsPatchesSchema2Schema,
    expectedComponentRevision: bInspectionsPatchesSchema5Schema,
    op: z.literal("clear"),
  }),
  z.strictObject({
    componentId: bInspectionsPatchesSchema2Schema,
    op: z.literal("appendPhotos"),
    photoIds: bInspectionsPatchesSchema6Schema,
  }),
  z.strictObject({
    componentId: bInspectionsPatchesSchema2Schema,
    expectedComponentRevision: bInspectionsPatchesSchema5Schema,
    op: z.literal("removePhotos"),
    photoIds: bInspectionsPatchesSchema6Schema,
  }),
]);

export const bInspectionsPatchesSchema1Schema = z.strictObject({
  sheetId: bInspectionsPatchesSchema2Schema,
  templateVersionId: bInspectionsPatchesSchema2Schema,
  requestId: z.string().min(1).max(255),
  changes: z.array(bInspectionsPatchesSchema3Schema).min(1).max(50),
});

export const bInspectionsPatchesSchema0Schema = z
  .array(bInspectionsPatchesSchema1Schema)
  .min(1)
  .max(10);

export const rInspectionsPatchesSchema1Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rInspectionsPatchesSchema2Schema = z.strictObject({
  questionId: rInspectionsPatchesSchema1Schema,
  componentId: rInspectionsPatchesSchema1Schema,
});

export const rInspectionsPatchesSchema3Schema = z.string().min(1).max(500);

export const rInspectionsPatchesSchema4Schema = z
  .string()
  .min(1)
  .max(255)
  .regex(new RegExp("^[A-Za-z0-9_.[\\]-]+$"));

export const rInspectionsPatchesSchema5Schema = z.strictObject({
  field: rInspectionsPatchesSchema4Schema,
  message: z.string().min(1).max(500),
});

export const rInspectionsPatchesSchema0Schema = z.union([
  z.strictObject({
    sheetId: rInspectionsPatchesSchema1Schema,
    templateVersionId: rInspectionsPatchesSchema1Schema,
    sheetRevision: z.number().int().min(1).max(9007199254740991),
    progress: z.enum(["unfilled", "incomplete", "complete"]),
    scoreSummary: z
      .strictObject({
        earnedTenths: z.number().int().min(0).max(2400000000),
        maxTenths: z.number().int().min(0).max(2400000000),
        scoredCount: z.number().int().min(0).max(2400),
        scoreCount: z.number().int().min(1).max(2400),
        rate: z.union([z.number().min(0).max(1), z.null()]),
      })
      .optional(),
    missingRequiredCount: z.number().int().min(0).max(2400),
    missingRequired: z.array(rInspectionsPatchesSchema2Schema).max(20),
    status: z.literal("applied"),
  }),
  z.strictObject({
    sheetId: rInspectionsPatchesSchema1Schema,
    status: z.literal("conflict"),
    error: z.union([
      z.strictObject({
        message: rInspectionsPatchesSchema3Schema,
        code: z.literal("INSPECTION_CONFLICT"),
        details: z.strictObject({
          reason: z.enum([
            "nonempty",
            "revision",
            "version",
            "ambiguous",
            "stale_cursor",
          ]),
        }),
      }),
      z.strictObject({
        message: rInspectionsPatchesSchema3Schema,
        code: z.literal("INSPECTION_IDEMPOTENCY_CONFLICT"),
      }),
    ]),
  }),
  z.strictObject({
    sheetId: rInspectionsPatchesSchema1Schema,
    status: z.literal("failed"),
    error: z.union([
      z.strictObject({
        message: rInspectionsPatchesSchema3Schema,
        code: z.enum(["INSPECTION_NOT_FOUND", "INSPECTION_FORBIDDEN"]),
      }),
      z.strictObject({
        message: rInspectionsPatchesSchema3Schema,
        code: z.literal("INSPECTION_INVALID"),
        details: z
          .strictObject({
            field: rInspectionsPatchesSchema4Schema,
            issues: z
              .array(rInspectionsPatchesSchema5Schema)
              .min(1)
              .max(20)
              .optional(),
          })
          .optional(),
      }),
      z.strictObject({
        message: rInspectionsPatchesSchema3Schema,
        code: z.enum([
          "INSPECTION_LIMIT_EXCEEDED",
          "INSPECTION_MEDIA_UNSUPPORTED",
          "INTERNAL_ERROR",
        ]),
      }),
    ]),
  }),
]);

export const rInspectionsPhotosUploadSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bInspectionsSheetsCreateSchema0Schema = z.string().min(1).max(128);

export const bInspectionsSheetsCreateSchema1Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bInspectionsSheetsCreateSchema2Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bInspectionsSheetsCreateSchema3Schema = z.string().min(1).max(255);

export const bInspectionsSheetsCreateSchema4Schema =
  bInspectionsSheetsCreateSchema1Schema;

export const bInspectionsSheetsCreateSchema5Schema =
  bInspectionsSheetsCreateSchema1Schema;

export const rInspectionsSheetsCreateSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rInspectionsSheetsReadSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rInspectionsSheetsReadSchema1Schema = z
  .number()
  .int()
  .min(1)
  .max(9007199254740991);

export const rInspectionsSheetsReadSchema4Schema = z.string().max(120);

export const rInspectionsSheetsReadSchema5Schema = z.boolean();

export const rInspectionsSheetsReadSchema6Schema = z.literal("score");

export const rInspectionsSheetsReadSchema7Schema = z
  .number()
  .int()
  .min(0)
  .max(1000000);

export const rInspectionsSheetsReadSchema8Schema = z.strictObject({
  id: z.string().min(1).max(64),
  label: rInspectionsSheetsReadSchema4Schema,
});

export const rInspectionsSheetsReadSchema3Schema = z.union([
  z.strictObject({
    componentId: rInspectionsSheetsReadSchema0Schema,
    label: rInspectionsSheetsReadSchema4Schema,
    kind: z.literal("sop"),
    text: z.string().max(4000),
  }),
  z.strictObject({
    componentId: rInspectionsSheetsReadSchema0Schema,
    label: rInspectionsSheetsReadSchema4Schema,
    required: rInspectionsSheetsReadSchema5Schema,
    kind: rInspectionsSheetsReadSchema6Schema,
    minTenths: rInspectionsSheetsReadSchema7Schema,
    maxTenths: rInspectionsSheetsReadSchema7Schema,
  }),
  z.strictObject({
    componentId: rInspectionsSheetsReadSchema0Schema,
    label: rInspectionsSheetsReadSchema4Schema,
    required: rInspectionsSheetsReadSchema5Schema,
    kind: z.literal("comment"),
  }),
  z.strictObject({
    componentId: rInspectionsSheetsReadSchema0Schema,
    label: rInspectionsSheetsReadSchema4Schema,
    required: rInspectionsSheetsReadSchema5Schema,
    kind: z.literal("photo"),
  }),
  z.strictObject({
    componentId: rInspectionsSheetsReadSchema0Schema,
    label: rInspectionsSheetsReadSchema4Schema,
    required: rInspectionsSheetsReadSchema5Schema,
    kind: z.literal("status"),
    options: z.array(rInspectionsSheetsReadSchema8Schema).max(32),
  }),
]);

export const rInspectionsSheetsReadSchema9Schema = z.strictObject({
  componentId: rInspectionsSheetsReadSchema0Schema,
  componentRevision: z.number().int().min(0).max(9007199254740991),
  value: z.union([
    z.number().int().min(0).max(1000000),
    z.string().min(1).max(4000),
    z.array(rInspectionsSheetsReadSchema0Schema).max(20),
    z.null(),
  ]),
});

export const rInspectionsSheetsReadSchema2Schema = z.strictObject({
  questionId: rInspectionsSheetsReadSchema0Schema,
  title: z.string().max(120),
  category: z.string().max(120),
  questionRevision: rInspectionsSheetsReadSchema1Schema,
  components: z.array(rInspectionsSheetsReadSchema3Schema).max(12),
  answers: z.array(rInspectionsSheetsReadSchema9Schema).max(12),
});

export const rInspectionsSheetsReadSchema10Schema = z.strictObject({
  questionId: rInspectionsSheetsReadSchema0Schema,
  componentId: rInspectionsSheetsReadSchema0Schema,
});

export const bInspectionsSheetsReplaceSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bInspectionsSheetsReplaceSchema1Schema = z
  .number()
  .int()
  .min(1)
  .max(9007199254740991);

export const bInspectionsSheetsReplaceSchema2Schema = z
  .string()
  .min(1)
  .max(255);

export const rInspectionsSheetsReplaceSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rInspectionsSheetsReplaceSchema1Schema = z.strictObject({
  questionId: rInspectionsSheetsReplaceSchema0Schema,
  componentId: rInspectionsSheetsReplaceSchema0Schema,
});

export const rInspectionsSheetsReplacementSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rInspectionsSheetsReplacementSchema1Schema = z
  .number()
  .int()
  .min(1)
  .max(9007199254740991);

export const rInspectionsSheetsReplacementSchema2Schema = z
  .array(rInspectionsSheetsReplacementSchema0Schema)
  .max(200);

export const rInspectionsSheetsReplacementSchema4Schema = z.string().max(120);

export const rInspectionsSheetsReplacementSchema3Schema = z.strictObject({
  questionId: rInspectionsSheetsReplacementSchema0Schema,
  sourceTitle: rInspectionsSheetsReplacementSchema4Schema.optional(),
  targetTitle: rInspectionsSheetsReplacementSchema4Schema.optional(),
});

export const bInspectionsSheetsVoidSchema0Schema = z
  .number()
  .int()
  .min(1)
  .max(9007199254740991);

export const bInspectionsSheetsVoidSchema1Schema = z.string().min(1).max(255);

export const rInspectionsSheetsVoidSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bInspectionsTemplatesActivateSchema0Schema = z
  .string()
  .min(1)
  .max(128);

export const bInspectionsTemplatesActivateSchema1Schema = z
  .number()
  .int()
  .min(1)
  .max(9007199254740991);

export const rInspectionsTemplatesActivateSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rInspectionsTemplatesActivateSchema1Schema = z
  .number()
  .int()
  .min(1)
  .max(9007199254740991);

export const bInspectionsTemplatesCreateSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bInspectionsTemplatesCreateSchema1Schema = z
  .string()
  .min(1)
  .max(128);

export const bInspectionsTemplatesCreateSchema3Schema = z.string().max(120);

export const bInspectionsTemplatesCreateSchema4Schema = z.union([
  z.enum(["store", "employee", "department"]),
  z.null(),
]);

export const bInspectionsTemplatesCreateSchema5Schema = z
  .array(bInspectionsTemplatesCreateSchema0Schema)
  .max(200);

export const bInspectionsTemplatesCreateSchema9Schema = z.string().max(120);

export const bInspectionsTemplatesCreateSchema10Schema = z.boolean();

export const bInspectionsTemplatesCreateSchema11Schema = z.literal("score");

export const bInspectionsTemplatesCreateSchema13Schema = z
  .number()
  .int()
  .min(0)
  .max(1000000);

export const bInspectionsTemplatesCreateSchema12Schema = z.union([
  bInspectionsTemplatesCreateSchema13Schema,
  z.null(),
]);

export const bInspectionsTemplatesCreateSchema14Schema = z.union([
  bInspectionsTemplatesCreateSchema13Schema,
  z.null(),
]);

export const bInspectionsTemplatesCreateSchema15Schema = z.strictObject({
  id: z.string().min(1).max(64),
  label: bInspectionsTemplatesCreateSchema9Schema,
});

export const bInspectionsTemplatesCreateSchema8Schema = z.union([
  z.strictObject({
    componentId: bInspectionsTemplatesCreateSchema0Schema,
    label: bInspectionsTemplatesCreateSchema9Schema,
    kind: z.literal("sop"),
    text: z.string().max(4000),
  }),
  z.strictObject({
    componentId: bInspectionsTemplatesCreateSchema0Schema,
    label: bInspectionsTemplatesCreateSchema9Schema,
    required: bInspectionsTemplatesCreateSchema10Schema,
    kind: bInspectionsTemplatesCreateSchema11Schema,
    minTenths: bInspectionsTemplatesCreateSchema12Schema.optional(),
    maxTenths: bInspectionsTemplatesCreateSchema14Schema.optional(),
  }),
  z.strictObject({
    componentId: bInspectionsTemplatesCreateSchema0Schema,
    label: bInspectionsTemplatesCreateSchema9Schema,
    required: bInspectionsTemplatesCreateSchema10Schema,
    kind: z.literal("comment"),
  }),
  z.strictObject({
    componentId: bInspectionsTemplatesCreateSchema0Schema,
    label: bInspectionsTemplatesCreateSchema9Schema,
    required: bInspectionsTemplatesCreateSchema10Schema,
    kind: z.literal("photo"),
  }),
  z.strictObject({
    componentId: bInspectionsTemplatesCreateSchema0Schema,
    label: bInspectionsTemplatesCreateSchema9Schema,
    required: bInspectionsTemplatesCreateSchema10Schema,
    kind: z.literal("status"),
    options: z
      .array(bInspectionsTemplatesCreateSchema15Schema)
      .max(32)
      .optional(),
  }),
]);

export const bInspectionsTemplatesCreateSchema7Schema = z.strictObject({
  questionId: bInspectionsTemplatesCreateSchema0Schema,
  title: bInspectionsTemplatesCreateSchema3Schema,
  components: z.array(bInspectionsTemplatesCreateSchema8Schema).max(12),
});

export const bInspectionsTemplatesCreateSchema6Schema = z
  .array(bInspectionsTemplatesCreateSchema7Schema)
  .max(200);

export const bInspectionsTemplatesCreateSchema2Schema = z.strictObject({
  title: bInspectionsTemplatesCreateSchema3Schema,
  targetType: bInspectionsTemplatesCreateSchema4Schema.optional(),
  storeIds: bInspectionsTemplatesCreateSchema5Schema,
  questions: bInspectionsTemplatesCreateSchema6Schema,
});

export const rInspectionsTemplatesCreateSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rInspectionsTemplatesCreateSchema1Schema = z
  .number()
  .int()
  .min(1)
  .max(9007199254740991);

export const bInspectionsTemplatesCreateActiveSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bInspectionsTemplatesCreateActiveSchema1Schema = z
  .string()
  .min(1)
  .max(128);

export const bInspectionsTemplatesCreateActiveSchema3Schema = z
  .string()
  .max(120);

export const bInspectionsTemplatesCreateActiveSchema4Schema = z.union([
  z.enum(["store", "employee", "department"]),
  z.null(),
]);

export const bInspectionsTemplatesCreateActiveSchema5Schema = z
  .array(bInspectionsTemplatesCreateActiveSchema0Schema)
  .max(200);

export const bInspectionsTemplatesCreateActiveSchema9Schema = z
  .string()
  .max(120);

export const bInspectionsTemplatesCreateActiveSchema10Schema = z.boolean();

export const bInspectionsTemplatesCreateActiveSchema11Schema =
  z.literal("score");

export const bInspectionsTemplatesCreateActiveSchema13Schema = z
  .number()
  .int()
  .min(0)
  .max(1000000);

export const bInspectionsTemplatesCreateActiveSchema12Schema = z.union([
  bInspectionsTemplatesCreateActiveSchema13Schema,
  z.null(),
]);

export const bInspectionsTemplatesCreateActiveSchema14Schema = z.union([
  bInspectionsTemplatesCreateActiveSchema13Schema,
  z.null(),
]);

export const bInspectionsTemplatesCreateActiveSchema15Schema = z.strictObject({
  id: z.string().min(1).max(64),
  label: bInspectionsTemplatesCreateActiveSchema9Schema,
});

export const bInspectionsTemplatesCreateActiveSchema8Schema = z.union([
  z.strictObject({
    componentId: bInspectionsTemplatesCreateActiveSchema0Schema,
    label: bInspectionsTemplatesCreateActiveSchema9Schema,
    kind: z.literal("sop"),
    text: z.string().max(4000),
  }),
  z.strictObject({
    componentId: bInspectionsTemplatesCreateActiveSchema0Schema,
    label: bInspectionsTemplatesCreateActiveSchema9Schema,
    required: bInspectionsTemplatesCreateActiveSchema10Schema,
    kind: bInspectionsTemplatesCreateActiveSchema11Schema,
    minTenths: bInspectionsTemplatesCreateActiveSchema12Schema.optional(),
    maxTenths: bInspectionsTemplatesCreateActiveSchema14Schema.optional(),
  }),
  z.strictObject({
    componentId: bInspectionsTemplatesCreateActiveSchema0Schema,
    label: bInspectionsTemplatesCreateActiveSchema9Schema,
    required: bInspectionsTemplatesCreateActiveSchema10Schema,
    kind: z.literal("comment"),
  }),
  z.strictObject({
    componentId: bInspectionsTemplatesCreateActiveSchema0Schema,
    label: bInspectionsTemplatesCreateActiveSchema9Schema,
    required: bInspectionsTemplatesCreateActiveSchema10Schema,
    kind: z.literal("photo"),
  }),
  z.strictObject({
    componentId: bInspectionsTemplatesCreateActiveSchema0Schema,
    label: bInspectionsTemplatesCreateActiveSchema9Schema,
    required: bInspectionsTemplatesCreateActiveSchema10Schema,
    kind: z.literal("status"),
    options: z
      .array(bInspectionsTemplatesCreateActiveSchema15Schema)
      .max(32)
      .optional(),
  }),
]);

export const bInspectionsTemplatesCreateActiveSchema7Schema = z.strictObject({
  questionId: bInspectionsTemplatesCreateActiveSchema0Schema,
  title: bInspectionsTemplatesCreateActiveSchema3Schema,
  components: z.array(bInspectionsTemplatesCreateActiveSchema8Schema).max(12),
});

export const bInspectionsTemplatesCreateActiveSchema6Schema = z
  .array(bInspectionsTemplatesCreateActiveSchema7Schema)
  .max(200);

export const bInspectionsTemplatesCreateActiveSchema2Schema = z.strictObject({
  title: bInspectionsTemplatesCreateActiveSchema3Schema,
  targetType: bInspectionsTemplatesCreateActiveSchema4Schema.optional(),
  storeIds: bInspectionsTemplatesCreateActiveSchema5Schema,
  questions: bInspectionsTemplatesCreateActiveSchema6Schema,
});

export const rInspectionsTemplatesCreateActiveSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rInspectionsTemplatesCreateActiveSchema1Schema = z
  .number()
  .int()
  .min(1)
  .max(9007199254740991);

export const bInspectionsTemplatesDeactivateSchema0Schema = z
  .string()
  .min(1)
  .max(128);

export const bInspectionsTemplatesDeactivateSchema1Schema = z
  .number()
  .int()
  .min(1)
  .max(9007199254740991);

export const rInspectionsTemplatesDeactivateSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rInspectionsTemplatesDeactivateSchema1Schema = z
  .number()
  .int()
  .min(1)
  .max(9007199254740991);

export const rInspectionsTemplatesListSchema1Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rInspectionsTemplatesListSchema2Schema = z
  .number()
  .int()
  .min(1)
  .max(9007199254740991);

export const rInspectionsTemplatesListSchema0Schema = z.strictObject({
  templateId: rInspectionsTemplatesListSchema1Schema,
  draftRevision: rInspectionsTemplatesListSchema2Schema,
  activeTemplateVersionId: z.union([
    rInspectionsTemplatesListSchema1Schema,
    z.null(),
  ]),
  activeRevision: z.union([rInspectionsTemplatesListSchema2Schema, z.null()]),
  title: z.string().max(120),
});

export const rInspectionsTemplatesPreviewSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rInspectionsTemplatesPreviewSchema1Schema = z
  .number()
  .int()
  .min(1)
  .max(9007199254740991);

export const rInspectionsTemplatesPreviewSchema2Schema = z.string().max(120);

export const rInspectionsTemplatesPreviewSchema5Schema = z.string().max(120);

export const rInspectionsTemplatesPreviewSchema6Schema = z.boolean();

export const rInspectionsTemplatesPreviewSchema7Schema = z.literal("score");

export const rInspectionsTemplatesPreviewSchema9Schema = z
  .number()
  .int()
  .min(0)
  .max(1000000);

export const rInspectionsTemplatesPreviewSchema8Schema = z.union([
  rInspectionsTemplatesPreviewSchema9Schema,
  z.null(),
]);

export const rInspectionsTemplatesPreviewSchema10Schema = z.union([
  rInspectionsTemplatesPreviewSchema9Schema,
  z.null(),
]);

export const rInspectionsTemplatesPreviewSchema11Schema = z.strictObject({
  id: z.string().min(1).max(64),
  label: rInspectionsTemplatesPreviewSchema5Schema,
});

export const rInspectionsTemplatesPreviewSchema4Schema = z.union([
  z.strictObject({
    componentId: rInspectionsTemplatesPreviewSchema0Schema,
    label: rInspectionsTemplatesPreviewSchema5Schema,
    kind: z.literal("sop"),
    text: z.string().max(4000),
  }),
  z.strictObject({
    componentId: rInspectionsTemplatesPreviewSchema0Schema,
    label: rInspectionsTemplatesPreviewSchema5Schema,
    required: rInspectionsTemplatesPreviewSchema6Schema,
    kind: rInspectionsTemplatesPreviewSchema7Schema,
    minTenths: rInspectionsTemplatesPreviewSchema8Schema.optional(),
    maxTenths: rInspectionsTemplatesPreviewSchema10Schema.optional(),
  }),
  z.strictObject({
    componentId: rInspectionsTemplatesPreviewSchema0Schema,
    label: rInspectionsTemplatesPreviewSchema5Schema,
    required: rInspectionsTemplatesPreviewSchema6Schema,
    kind: z.literal("comment"),
  }),
  z.strictObject({
    componentId: rInspectionsTemplatesPreviewSchema0Schema,
    label: rInspectionsTemplatesPreviewSchema5Schema,
    required: rInspectionsTemplatesPreviewSchema6Schema,
    kind: z.literal("photo"),
  }),
  z.strictObject({
    componentId: rInspectionsTemplatesPreviewSchema0Schema,
    label: rInspectionsTemplatesPreviewSchema5Schema,
    required: rInspectionsTemplatesPreviewSchema6Schema,
    kind: z.literal("status"),
    options: z
      .array(rInspectionsTemplatesPreviewSchema11Schema)
      .max(32)
      .optional(),
  }),
]);

export const rInspectionsTemplatesPreviewSchema3Schema = z.strictObject({
  questionId: rInspectionsTemplatesPreviewSchema0Schema,
  title: rInspectionsTemplatesPreviewSchema2Schema,
  category: z.string().max(120),
  components: z.array(rInspectionsTemplatesPreviewSchema4Schema).max(12),
  questionRevision: rInspectionsTemplatesPreviewSchema1Schema,
});

export const bInspectionsTemplatesSaveSchema0Schema = z.string().max(120);

export const bInspectionsTemplatesSaveSchema1Schema = z.union([
  z.enum(["store", "employee", "department"]),
  z.null(),
]);

export const bInspectionsTemplatesSaveSchema3Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bInspectionsTemplatesSaveSchema2Schema = z
  .array(bInspectionsTemplatesSaveSchema3Schema)
  .max(200);

export const bInspectionsTemplatesSaveSchema7Schema = z.string().max(120);

export const bInspectionsTemplatesSaveSchema8Schema = z.boolean();

export const bInspectionsTemplatesSaveSchema9Schema = z.literal("score");

export const bInspectionsTemplatesSaveSchema11Schema = z
  .number()
  .int()
  .min(0)
  .max(1000000);

export const bInspectionsTemplatesSaveSchema10Schema = z.union([
  bInspectionsTemplatesSaveSchema11Schema,
  z.null(),
]);

export const bInspectionsTemplatesSaveSchema12Schema = z.union([
  bInspectionsTemplatesSaveSchema11Schema,
  z.null(),
]);

export const bInspectionsTemplatesSaveSchema13Schema = z.strictObject({
  id: z.string().min(1).max(64),
  label: bInspectionsTemplatesSaveSchema7Schema,
});

export const bInspectionsTemplatesSaveSchema6Schema = z.union([
  z.strictObject({
    componentId: bInspectionsTemplatesSaveSchema3Schema,
    label: bInspectionsTemplatesSaveSchema7Schema,
    kind: z.literal("sop"),
    text: z.string().max(4000),
  }),
  z.strictObject({
    componentId: bInspectionsTemplatesSaveSchema3Schema,
    label: bInspectionsTemplatesSaveSchema7Schema,
    required: bInspectionsTemplatesSaveSchema8Schema,
    kind: bInspectionsTemplatesSaveSchema9Schema,
    minTenths: bInspectionsTemplatesSaveSchema10Schema.optional(),
    maxTenths: bInspectionsTemplatesSaveSchema12Schema.optional(),
  }),
  z.strictObject({
    componentId: bInspectionsTemplatesSaveSchema3Schema,
    label: bInspectionsTemplatesSaveSchema7Schema,
    required: bInspectionsTemplatesSaveSchema8Schema,
    kind: z.literal("comment"),
  }),
  z.strictObject({
    componentId: bInspectionsTemplatesSaveSchema3Schema,
    label: bInspectionsTemplatesSaveSchema7Schema,
    required: bInspectionsTemplatesSaveSchema8Schema,
    kind: z.literal("photo"),
  }),
  z.strictObject({
    componentId: bInspectionsTemplatesSaveSchema3Schema,
    label: bInspectionsTemplatesSaveSchema7Schema,
    required: bInspectionsTemplatesSaveSchema8Schema,
    kind: z.literal("status"),
    options: z
      .array(bInspectionsTemplatesSaveSchema13Schema)
      .max(32)
      .optional(),
  }),
]);

export const bInspectionsTemplatesSaveSchema5Schema = z.strictObject({
  questionId: bInspectionsTemplatesSaveSchema3Schema,
  title: bInspectionsTemplatesSaveSchema0Schema,
  components: z.array(bInspectionsTemplatesSaveSchema6Schema).max(12),
});

export const bInspectionsTemplatesSaveSchema4Schema = z
  .array(bInspectionsTemplatesSaveSchema5Schema)
  .max(200);

export const rInspectionsTemplatesSaveSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rInspectionsTemplatesSaveSchema1Schema = z
  .number()
  .int()
  .min(1)
  .max(9007199254740991);

export const bLedgerCoverageSchema0Schema = z.string().min(1).max(512);

export const bLedgerCoverageSchema1Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rOrgSkillsCreateSchema0Schema = z.string().min(1).max(128);

export const rOrgSkillsListSchema0Schema = z.string().min(1).max(128);

export const rOrgSkillsReplaceSchema0Schema = z.string().min(1).max(128);

export const rPermissionsAccountsListSchema0Schema = z.enum(["group", "store"]);

export const rPermissionsAccountsListSchema2Schema = z.string().min(1);

export const rPermissionsAccountsListSchema1Schema = z.union([
  z.strictObject({
    kind: z.literal("all"),
  }),
  z.strictObject({
    kind: z.literal("fixed"),
    values: z.array(rPermissionsAccountsListSchema2Schema).min(1),
  }),
]);

export const rPermissionsAccountsListSchema4Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rPermissionsAccountsListSchema3Schema = z
  .array(rPermissionsAccountsListSchema4Schema)
  .max(1000);

export const rPermissionsAccountsReadSchema0Schema = z.enum(["group", "store"]);

export const rPermissionsAccountsReadSchema2Schema = z.string().min(1);

export const rPermissionsAccountsReadSchema1Schema = z.union([
  z.strictObject({
    kind: z.literal("all"),
  }),
  z.strictObject({
    kind: z.literal("fixed"),
    values: z.array(rPermissionsAccountsReadSchema2Schema).min(1),
  }),
]);

export const rPermissionsAccountsReadSchema4Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rPermissionsAccountsReadSchema3Schema = z
  .array(rPermissionsAccountsReadSchema4Schema)
  .max(1000);

export const bPermissionsAccountsUpdateSchema0Schema = z
  .string()
  .regex(new RegExp("^(0|[1-9]\\d*)$"));

export const bPermissionsAccountsUpdateSchema2Schema = z
  .string()
  .min(1)
  .max(64);

export const bPermissionsAccountsUpdateSchema3Schema = z
  .string()
  .min(1)
  .max(64);

export const bPermissionsAccountsUpdateSchema4Schema = z
  .string()
  .min(1)
  .max(128);

export const bPermissionsAccountsUpdateSchema6Schema = z
  .string()
  .min(1)
  .max(64);

export const bPermissionsAccountsUpdateSchema5Schema = z
  .array(bPermissionsAccountsUpdateSchema6Schema)
  .min(1);

export const bPermissionsAccountsUpdateSchema9Schema = z.string().min(1);

export const bPermissionsAccountsUpdateSchema8Schema = z.union([
  z.strictObject({
    kind: z.literal("all"),
  }),
  z.strictObject({
    kind: z.literal("fixed"),
    values: z.array(bPermissionsAccountsUpdateSchema9Schema).min(1),
  }),
]);

export const bPermissionsAccountsUpdateSchema7Schema = z
  .object({})
  .catchall(bPermissionsAccountsUpdateSchema8Schema);

export const bPermissionsAccountsUpdateSchema1Schema = z.union([
  z.strictObject({
    id: bPermissionsAccountsUpdateSchema2Schema,
    orgId: bPermissionsAccountsUpdateSchema3Schema,
    enterpriseKey: bPermissionsAccountsUpdateSchema4Schema,
    categoryIds: bPermissionsAccountsUpdateSchema5Schema,
    dimensions: bPermissionsAccountsUpdateSchema7Schema,
    ownership: z.literal("group"),
  }),
  z.strictObject({
    id: bPermissionsAccountsUpdateSchema2Schema,
    orgId: bPermissionsAccountsUpdateSchema3Schema,
    enterpriseKey: bPermissionsAccountsUpdateSchema4Schema,
    categoryIds: bPermissionsAccountsUpdateSchema5Schema,
    dimensions: bPermissionsAccountsUpdateSchema7Schema,
    ownership: z.literal("store"),
    stores: bPermissionsAccountsUpdateSchema8Schema,
  }),
]);

export const bPermissionsAccountsUpdateSchema13Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bPermissionsAccountsUpdateSchema12Schema = z
  .array(bPermissionsAccountsUpdateSchema13Schema)
  .max(1000);

export const bPermissionsAccountsUpdateSchema11Schema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  readStores: z.union([
    z.strictObject({
      kind: z.literal("all"),
    }),
    z.strictObject({
      kind: z.literal("fixed"),
      storeIds: bPermissionsAccountsUpdateSchema12Schema,
    }),
  ]),
  writeStoreIds: bPermissionsAccountsUpdateSchema12Schema,
  manageTemplates: z.boolean(),
  confirmLoseFutureStores: z.literal(true).optional(),
});

export const bPermissionsAccountsUpdateSchema10Schema = z
  .array(bPermissionsAccountsUpdateSchema11Schema)
  .max(200);

export const bPermissionsAccountsUpdateSchema15Schema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  readStores: z.union([
    z.strictObject({
      kind: z.literal("all"),
    }),
    z.strictObject({
      kind: z.literal("fixed"),
      storeIds: bPermissionsAccountsUpdateSchema12Schema,
    }),
  ]),
  writeStoreIds: bPermissionsAccountsUpdateSchema12Schema,
  confirmLoseFutureStores: z.literal(true).optional(),
});

export const bPermissionsAccountsUpdateSchema14Schema = z
  .array(bPermissionsAccountsUpdateSchema15Schema)
  .max(200);

export const rPermissionsAccountsUpdateSchema1Schema = z.string().min(1);

export const rPermissionsAccountsUpdateSchema0Schema = z.union([
  z.strictObject({
    kind: z.literal("all"),
  }),
  z.strictObject({
    kind: z.literal("fixed"),
    values: z.array(rPermissionsAccountsUpdateSchema1Schema).min(1),
  }),
]);

export const rPermissionsAccountsUpdateSchema3Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rPermissionsAccountsUpdateSchema2Schema = z
  .array(rPermissionsAccountsUpdateSchema3Schema)
  .max(1000);

export const bPermissionsCategoriesCreateSchema0Schema = z.enum([
  "group",
  "store",
]);

export const bPermissionsCategoriesUpdateSchema0Schema = z
  .string()
  .regex(new RegExp("^(0|[1-9]\\d*)$"));

export const bPermissionsCategoriesUpdateSchema1Schema = z
  .string()
  .min(1)
  .max(255);

export const bPermissionsCategoriesUpdateSchema2Schema = z.enum([
  "group",
  "store",
]);

export const rPermissionsDocumentsListSchema0Schema = z.string().min(1);

export const bPermissionsDocumentsUpdateSchema1Schema = z.string().min(1);

export const bPermissionsDocumentsUpdateSchema0Schema = z.union([
  z.strictObject({
    enterpriseKey: z.string().min(1),
    ownership: z.literal("group"),
    dimensions: z.object({}).catchall(bPermissionsDocumentsUpdateSchema1Schema),
  }),
  z.strictObject({
    enterpriseKey: z.string().min(1),
    ownership: z.literal("store"),
    storeName: z.string().min(1).max(255),
    dimensions: z.object({}).catchall(bPermissionsDocumentsUpdateSchema1Schema),
  }),
]);

export const rPermissionsMeReadSchema0Schema = z.enum(["group", "store"]);

export const rPermissionsMeReadSchema2Schema = z.string().min(1);

export const rPermissionsMeReadSchema1Schema = z.union([
  z.strictObject({
    kind: z.literal("all"),
  }),
  z.strictObject({
    kind: z.literal("fixed"),
    values: z.array(rPermissionsMeReadSchema2Schema).min(1),
  }),
]);

export const rPermissionsMeReadSchema4Schema = z.strictObject({
  enterpriseKey: z.string(),
  enterpriseName: z.string(),
});

export const rPermissionsMeReadSchema3Schema = z.strictObject({
  complete: z.literal(true),
  read: z.array(rPermissionsMeReadSchema4Schema),
  write: z.array(rPermissionsMeReadSchema4Schema),
});

export const bPermissionsStoresUpsertSchema0Schema = z.string().min(1).max(255);

export const rRegistrationSessionSchema0Schema = z.strictObject({
  prefix: z.string().regex(new RegExp("^[A-Za-z0-9]{1,64}$")),
  sceneId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export const rRegistrationSessionSchema1Schema = z.string().min(1).max(320);

export const rRegistrationSessionSchema2Schema = z.string().min(1);

export const bSalesAttributionsConfirmSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bSalesAttributionsConfirmSchema3Schema = z.literal("meituan");

export const bSalesAttributionsConfirmSchema4Schema = z
  .string()
  .min(1)
  .max(255);

export const bSalesAttributionsConfirmSchema5Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bSalesAttributionsConfirmSchema6Schema =
  bSalesAttributionsConfirmSchema4Schema;

export const bSalesAttributionsConfirmSchema7Schema = z.enum([
  "美团外卖",
  "京东秒送",
  "淘宝闪购",
]);

export const bSalesAttributionsConfirmSchema2Schema = z.union([
  z.strictObject({
    source: bSalesAttributionsConfirmSchema3Schema,
    code: bSalesAttributionsConfirmSchema4Schema,
    kind: z.literal("standard"),
    sku: bSalesAttributionsConfirmSchema4Schema,
    entryId: z.string().min(1).max(32),
  }),
  z.strictObject({
    source: bSalesAttributionsConfirmSchema3Schema,
    code: bSalesAttributionsConfirmSchema4Schema,
    storeId: bSalesAttributionsConfirmSchema5Schema,
    spec: bSalesAttributionsConfirmSchema6Schema.optional(),
    kind: z.literal("store"),
    channel: z.literal("店内销售"),
  }),
  z.strictObject({
    source: bSalesAttributionsConfirmSchema3Schema,
    code: bSalesAttributionsConfirmSchema4Schema,
    storeId: bSalesAttributionsConfirmSchema5Schema,
    spec: bSalesAttributionsConfirmSchema6Schema.optional(),
    kind: z.literal("takeaway"),
    channel: bSalesAttributionsConfirmSchema7Schema,
    shopId: bSalesAttributionsConfirmSchema4Schema.optional(),
    variantId: bSalesAttributionsConfirmSchema4Schema.optional(),
  }),
  z.strictObject({
    source: bSalesAttributionsConfirmSchema3Schema,
    code: bSalesAttributionsConfirmSchema4Schema,
    kind: z.literal("kitchen"),
    storeId: bSalesAttributionsConfirmSchema5Schema,
    channel: z.union([
      z.literal("店内销售"),
      bSalesAttributionsConfirmSchema7Schema,
    ]),
  }),
]);

export const bSalesAttributionsConfirmSchema8Schema = z.enum([
  "set",
  "end",
  "revoke",
]);

export const bSalesAttributionsConfirmSchema9Schema = z.enum([
  "department",
  "sku",
]);

export const bSalesAttributionsConfirmSchema11Schema = z
  .number()
  .int()
  .max(1000000)
  .gt(0);

export const bSalesAttributionsConfirmSchema10Schema = z.union([
  z.strictObject({
    kind: z.literal("department"),
    departmentId: bSalesAttributionsConfirmSchema5Schema,
  }),
  z.strictObject({
    kind: z.literal("excluded"),
  }),
  z.strictObject({
    kind: z.literal("sku"),
    scope: z.enum(["store", "enterprise"]),
    sku: bSalesAttributionsConfirmSchema4Schema,
    spu: bSalesAttributionsConfirmSchema4Schema,
    spec: bSalesAttributionsConfirmSchema4Schema.optional(),
    entryId: z.string().min(1).max(32).optional(),
    conversion: z
      .strictObject({
        numerator: bSalesAttributionsConfirmSchema11Schema,
        denominator: bSalesAttributionsConfirmSchema11Schema,
      })
      .optional(),
  }),
]);

export const bSalesAttributionsConfirmSchema12Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bSalesAttributionsConfirmSchema13Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bSalesAttributionsConfirmSchema14Schema = z
  .string()
  .min(1)
  .max(512);

export const bSalesAttributionsConfirmSchema15Schema = z
  .string()
  .regex(new RegExp("^[a-f0-9]{64}$"));

export const bSalesAttributionsConfirmSchema16Schema = z
  .string()
  .regex(new RegExp("^[a-f0-9]{64}$"));

export const bSalesAttributionsConfirmSchema17Schema = z.strictObject({
  version: z.number().int().max(9007199254740991).gt(0),
  effectiveFrom: z.union([
    z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
        ),
      ),
    z.null(),
  ]),
  effectiveTo: z.union([
    z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
        ),
      ),
    z.null(),
  ]),
});

export const bSalesAttributionsConfirmSchema18Schema = z.literal(true);

export const bSalesAttributionsConfirmSchema19Schema = z
  .number()
  .int()
  .min(0)
  .max(9007199254740991);

export const bSalesAttributionsConfirmSchema1Schema = z.strictObject({
  subject: bSalesAttributionsConfirmSchema2Schema,
  operation: bSalesAttributionsConfirmSchema8Schema,
  slot: bSalesAttributionsConfirmSchema9Schema,
  target: bSalesAttributionsConfirmSchema10Schema.optional(),
  effectiveFrom: bSalesAttributionsConfirmSchema12Schema.optional(),
  effectiveTo: bSalesAttributionsConfirmSchema13Schema.optional(),
  reason: bSalesAttributionsConfirmSchema14Schema,
  sourceVersion: bSalesAttributionsConfirmSchema15Schema.optional(),
  targetVersion: bSalesAttributionsConfirmSchema16Schema.optional(),
  sourcePeriod: bSalesAttributionsConfirmSchema17Schema.optional(),
  clearAll: bSalesAttributionsConfirmSchema18Schema.optional(),
  expectedVersion: bSalesAttributionsConfirmSchema19Schema,
});

export const bSalesAttributionsConfirmSchema20Schema = z
  .number()
  .int()
  .min(0)
  .max(9007199254740991);

export const rSalesAttributionsConfirmSchema0Schema = z
  .number()
  .int()
  .min(0)
  .max(9007199254740991);

export const bSalesAttributionsPreviewSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bSalesAttributionsPreviewSchema3Schema = z.literal("meituan");

export const bSalesAttributionsPreviewSchema4Schema = z
  .string()
  .min(1)
  .max(255);

export const bSalesAttributionsPreviewSchema5Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bSalesAttributionsPreviewSchema6Schema =
  bSalesAttributionsPreviewSchema4Schema;

export const bSalesAttributionsPreviewSchema7Schema = z.enum([
  "美团外卖",
  "京东秒送",
  "淘宝闪购",
]);

export const bSalesAttributionsPreviewSchema2Schema = z.union([
  z.strictObject({
    source: bSalesAttributionsPreviewSchema3Schema,
    code: bSalesAttributionsPreviewSchema4Schema,
    kind: z.literal("standard"),
    sku: bSalesAttributionsPreviewSchema4Schema,
    entryId: z.string().min(1).max(32),
  }),
  z.strictObject({
    source: bSalesAttributionsPreviewSchema3Schema,
    code: bSalesAttributionsPreviewSchema4Schema,
    storeId: bSalesAttributionsPreviewSchema5Schema,
    spec: bSalesAttributionsPreviewSchema6Schema.optional(),
    kind: z.literal("store"),
    channel: z.literal("店内销售"),
  }),
  z.strictObject({
    source: bSalesAttributionsPreviewSchema3Schema,
    code: bSalesAttributionsPreviewSchema4Schema,
    storeId: bSalesAttributionsPreviewSchema5Schema,
    spec: bSalesAttributionsPreviewSchema6Schema.optional(),
    kind: z.literal("takeaway"),
    channel: bSalesAttributionsPreviewSchema7Schema,
    shopId: bSalesAttributionsPreviewSchema4Schema.optional(),
    variantId: bSalesAttributionsPreviewSchema4Schema.optional(),
  }),
  z.strictObject({
    source: bSalesAttributionsPreviewSchema3Schema,
    code: bSalesAttributionsPreviewSchema4Schema,
    kind: z.literal("kitchen"),
    storeId: bSalesAttributionsPreviewSchema5Schema,
    channel: z.union([
      z.literal("店内销售"),
      bSalesAttributionsPreviewSchema7Schema,
    ]),
  }),
]);

export const bSalesAttributionsPreviewSchema8Schema = z.enum([
  "set",
  "end",
  "revoke",
]);

export const bSalesAttributionsPreviewSchema9Schema = z.enum([
  "department",
  "sku",
]);

export const bSalesAttributionsPreviewSchema11Schema = z
  .number()
  .int()
  .max(1000000)
  .gt(0);

export const bSalesAttributionsPreviewSchema10Schema = z.union([
  z.strictObject({
    kind: z.literal("department"),
    departmentId: bSalesAttributionsPreviewSchema5Schema,
  }),
  z.strictObject({
    kind: z.literal("excluded"),
  }),
  z.strictObject({
    kind: z.literal("sku"),
    scope: z.enum(["store", "enterprise"]),
    sku: bSalesAttributionsPreviewSchema4Schema,
    spu: bSalesAttributionsPreviewSchema4Schema,
    spec: bSalesAttributionsPreviewSchema4Schema.optional(),
    entryId: z.string().min(1).max(32).optional(),
    conversion: z
      .strictObject({
        numerator: bSalesAttributionsPreviewSchema11Schema,
        denominator: bSalesAttributionsPreviewSchema11Schema,
      })
      .optional(),
  }),
]);

export const bSalesAttributionsPreviewSchema12Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bSalesAttributionsPreviewSchema13Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bSalesAttributionsPreviewSchema14Schema = z
  .string()
  .min(1)
  .max(512);

export const bSalesAttributionsPreviewSchema15Schema = z
  .string()
  .regex(new RegExp("^[a-f0-9]{64}$"));

export const bSalesAttributionsPreviewSchema16Schema = z
  .string()
  .regex(new RegExp("^[a-f0-9]{64}$"));

export const bSalesAttributionsPreviewSchema17Schema = z.strictObject({
  version: z.number().int().max(9007199254740991).gt(0),
  effectiveFrom: z.union([
    z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
        ),
      ),
    z.null(),
  ]),
  effectiveTo: z.union([
    z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
        ),
      ),
    z.null(),
  ]),
});

export const bSalesAttributionsPreviewSchema18Schema = z.literal(true);

export const bSalesAttributionsPreviewSchema19Schema = z
  .number()
  .int()
  .min(0)
  .max(9007199254740991);

export const bSalesAttributionsPreviewSchema1Schema = z.strictObject({
  subject: bSalesAttributionsPreviewSchema2Schema,
  operation: bSalesAttributionsPreviewSchema8Schema,
  slot: bSalesAttributionsPreviewSchema9Schema,
  target: bSalesAttributionsPreviewSchema10Schema.optional(),
  effectiveFrom: bSalesAttributionsPreviewSchema12Schema.optional(),
  effectiveTo: bSalesAttributionsPreviewSchema13Schema.optional(),
  reason: bSalesAttributionsPreviewSchema14Schema,
  sourceVersion: bSalesAttributionsPreviewSchema15Schema.optional(),
  targetVersion: bSalesAttributionsPreviewSchema16Schema.optional(),
  sourcePeriod: bSalesAttributionsPreviewSchema17Schema.optional(),
  clearAll: bSalesAttributionsPreviewSchema18Schema.optional(),
  expectedVersion: bSalesAttributionsPreviewSchema19Schema,
});

export const rSalesAttributionsPreviewSchema0Schema = z
  .number()
  .int()
  .min(0)
  .max(9007199254740991);

export const rSalesAttributionsPreviewSchema1Schema = z.union([
  z.string(),
  z.null(),
]);

export const rSalesAttributionsPreviewSchema3Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rSalesAttributionsPreviewSchema4Schema = z
  .string()
  .min(1)
  .max(255);

export const rSalesAttributionsPreviewSchema5Schema = z
  .number()
  .int()
  .max(1000000)
  .gt(0);

export const rSalesAttributionsPreviewSchema2Schema = z.union([
  z.strictObject({
    kind: z.literal("department"),
    departmentId: rSalesAttributionsPreviewSchema3Schema,
  }),
  z.strictObject({
    kind: z.literal("excluded"),
  }),
  z.strictObject({
    kind: z.literal("sku"),
    scope: z.enum(["store", "enterprise"]),
    sku: rSalesAttributionsPreviewSchema4Schema,
    spu: rSalesAttributionsPreviewSchema4Schema,
    spec: rSalesAttributionsPreviewSchema4Schema.optional(),
    entryId: z.string().min(1).max(32).optional(),
    conversion: z
      .strictObject({
        numerator: rSalesAttributionsPreviewSchema5Schema,
        denominator: rSalesAttributionsPreviewSchema5Schema,
      })
      .optional(),
  }),
]);

export const rSalesAttributionsPreviewSchema6Schema = z.literal("meituan");

export const rSalesAttributionsPreviewSchema7Schema =
  rSalesAttributionsPreviewSchema4Schema;

export const rSalesAttributionsPreviewSchema8Schema = z.enum([
  "美团外卖",
  "京东秒送",
  "淘宝闪购",
]);

export const bSalesAttributionsQuerySchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bSalesAttributionsQuerySchema2Schema = z.literal("meituan");

export const bSalesAttributionsQuerySchema3Schema = z.string().min(1).max(255);

export const bSalesAttributionsQuerySchema4Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bSalesAttributionsQuerySchema5Schema =
  bSalesAttributionsQuerySchema3Schema;

export const bSalesAttributionsQuerySchema6Schema = z.enum([
  "美团外卖",
  "京东秒送",
  "淘宝闪购",
]);

export const bSalesAttributionsQuerySchema1Schema = z.union([
  z.strictObject({
    source: bSalesAttributionsQuerySchema2Schema,
    code: bSalesAttributionsQuerySchema3Schema,
    kind: z.literal("standard"),
    sku: bSalesAttributionsQuerySchema3Schema,
    entryId: z.string().min(1).max(32),
  }),
  z.strictObject({
    source: bSalesAttributionsQuerySchema2Schema,
    code: bSalesAttributionsQuerySchema3Schema,
    storeId: bSalesAttributionsQuerySchema4Schema,
    spec: bSalesAttributionsQuerySchema5Schema.optional(),
    kind: z.literal("store"),
    channel: z.literal("店内销售"),
  }),
  z.strictObject({
    source: bSalesAttributionsQuerySchema2Schema,
    code: bSalesAttributionsQuerySchema3Schema,
    storeId: bSalesAttributionsQuerySchema4Schema,
    spec: bSalesAttributionsQuerySchema5Schema.optional(),
    kind: z.literal("takeaway"),
    channel: bSalesAttributionsQuerySchema6Schema,
    shopId: bSalesAttributionsQuerySchema3Schema.optional(),
    variantId: bSalesAttributionsQuerySchema3Schema.optional(),
  }),
  z.strictObject({
    source: bSalesAttributionsQuerySchema2Schema,
    code: bSalesAttributionsQuerySchema3Schema,
    kind: z.literal("kitchen"),
    storeId: bSalesAttributionsQuerySchema4Schema,
    channel: z.union([
      z.literal("店内销售"),
      bSalesAttributionsQuerySchema6Schema,
    ]),
  }),
]);

export const rSalesAttributionsQuerySchema1Schema = z
  .number()
  .int()
  .min(0)
  .max(9007199254740991);

export const rSalesAttributionsQuerySchema2Schema = z.union([
  z.string(),
  z.null(),
]);

export const rSalesAttributionsQuerySchema3Schema = z.boolean();

export const rSalesAttributionsQuerySchema5Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rSalesAttributionsQuerySchema6Schema = z.string().min(1).max(255);

export const rSalesAttributionsQuerySchema7Schema = z
  .number()
  .int()
  .max(1000000)
  .gt(0);

export const rSalesAttributionsQuerySchema4Schema = z.union([
  z.strictObject({
    kind: z.literal("department"),
    departmentId: rSalesAttributionsQuerySchema5Schema,
  }),
  z.strictObject({
    kind: z.literal("excluded"),
  }),
  z.strictObject({
    kind: z.literal("sku"),
    scope: z.enum(["store", "enterprise"]),
    sku: rSalesAttributionsQuerySchema6Schema,
    spu: rSalesAttributionsQuerySchema6Schema,
    spec: rSalesAttributionsQuerySchema6Schema.optional(),
    entryId: z.string().min(1).max(32).optional(),
    conversion: z
      .strictObject({
        numerator: rSalesAttributionsQuerySchema7Schema,
        denominator: rSalesAttributionsQuerySchema7Schema,
      })
      .optional(),
  }),
]);

export const rSalesAttributionsQuerySchema0Schema = z.strictObject({
  version: rSalesAttributionsQuerySchema1Schema,
  effectiveFrom: rSalesAttributionsQuerySchema2Schema,
  effectiveTo: rSalesAttributionsQuerySchema2Schema,
  scheduled: rSalesAttributionsQuerySchema3Schema,
  target: rSalesAttributionsQuerySchema4Schema,
  segments: z.array(
    z.strictObject({
      effectiveFrom: rSalesAttributionsQuerySchema2Schema,
      effectiveTo: rSalesAttributionsQuerySchema2Schema,
    }),
  ),
});

export const rSalesAttributionsQuerySchema8Schema = z.strictObject({
  version: rSalesAttributionsQuerySchema1Schema.optional(),
  effectiveFrom: rSalesAttributionsQuerySchema2Schema,
  effectiveTo: rSalesAttributionsQuerySchema2Schema,
  scheduled: rSalesAttributionsQuerySchema3Schema,
  target: z.union([rSalesAttributionsQuerySchema4Schema, z.null()]),
});

export const rSalesAttributionsQuerySchema9Schema = z.literal("meituan");

export const rSalesAttributionsQuerySchema10Schema =
  rSalesAttributionsQuerySchema6Schema;

export const rSalesAttributionsQuerySchema11Schema = z.enum([
  "美团外卖",
  "京东秒送",
  "淘宝闪购",
]);

export const bShelfLifeSaveSchema1Schema = z.string().min(1).max(255);

export const bShelfLifeSaveSchema0Schema = z.strictObject({
  itemName: z.string().min(1).max(512),
  expected: z.union([bShelfLifeSaveSchema1Schema, z.null()]),
  shelfLife: z.union([bShelfLifeSaveSchema1Schema, z.null()]),
});

export const rShelfLifeSaveSchema0Schema = z
  .number()
  .int()
  .min(0)
  .max(9007199254740991);

export const bStoreProfilesAreaSaveSchema0Schema = z.strictObject({
  id: z.string().min(1).max(32).optional(),
  metric: z.enum(["buildingAreaM2", "usableAreaM2"]),
  effectiveFrom: z
    .string()
    .regex(
      new RegExp(
        "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    ),
  areaM2: z.union([
    z.string().regex(new RegExp("^(?:0|[1-9]\\d{0,9})(?:\\.\\d{1,2})?$")),
    z.null(),
  ]),
});

export const rStoreProfilesAreaSaveSchema0Schema = z.strictObject({
  id: z.string().min(1).max(32),
  metric: z.enum(["buildingAreaM2", "usableAreaM2"]),
  effectiveFrom: z
    .string()
    .regex(
      new RegExp(
        "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    ),
  areaM2: z.union([
    z.string().regex(new RegExp("^(?:0|[1-9]\\d{0,9})(?:\\.\\d{1,2})?$")),
    z.null(),
  ]),
});

export const bStoreProfilesBusinessDayPreviewSchema0Schema = z
  .string()
  .min(1)
  .max(128);

export const bStoreProfilesBusinessDayPreviewSchema1Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bStoreProfilesBusinessDayPreviewSchema2Schema = z.union([
  z.string().max(20).regex(new RegExp("^(0|[1-9]\\d*)$")),
  z.null(),
]);

export const bStoreProfilesBusinessDayPreviewSchema3Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bStoreProfilesBusinessDayPreviewSchema4Schema = z
  .string()
  .regex(new RegExp("^(?:[01]\\d|2[0-3]):[0-5]\\d$"));

export const bStoreProfilesBusinessDayPreviewSchema5Schema = z.enum([
  "same_day",
  "next_day",
]);

export const rStoreProfilesBusinessDayPreviewSchema0Schema = z
  .string()
  .regex(new RegExp("^(?:[01]\\d|2[0-3]):[0-5]\\d$"));

export const bStoreProfilesBusinessDaySaveSchema0Schema = z
  .string()
  .min(1)
  .max(128);

export const bStoreProfilesBusinessDaySaveSchema1Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bStoreProfilesBusinessDaySaveSchema2Schema = z.union([
  z.string().max(20).regex(new RegExp("^(0|[1-9]\\d*)$")),
  z.null(),
]);

export const bStoreProfilesBusinessDaySaveSchema3Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bStoreProfilesBusinessDaySaveSchema4Schema = z
  .string()
  .regex(new RegExp("^(?:[01]\\d|2[0-3]):[0-5]\\d$"));

export const bStoreProfilesBusinessDaySaveSchema5Schema = z.enum([
  "same_day",
  "next_day",
]);

export const rStoreProfilesBusinessDaySaveSchema0Schema = z
  .string()
  .regex(new RegExp("^(?:[01]\\d|2[0-3]):[0-5]\\d$"));

export const bStoreProfilesQuerySchema0Schema = z.enum(["summary", "detail"]);

export const bStoreProfilesQuerySchema1Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bStoreProfilesQuerySchema3Schema = z.boolean();

export const bStoreProfilesQuerySchema2Schema =
  bStoreProfilesQuerySchema3Schema;

export const bStoreProfilesQuerySchema4Schema = z.enum([
  "active",
  "historical",
  "all",
]);

export const bStoreProfilesQuerySchema5Schema = z.string().min(1).max(256);

export const bStoreProfilesQuerySchema6Schema = z.string().min(1).max(128);

export const bStoreProfilesQuerySchema8Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bStoreProfilesQuerySchema7Schema = z
  .array(bStoreProfilesQuerySchema8Schema)
  .min(1)
  .max(200);

export const bStoreProfilesQuerySchema9Schema = z.string().min(1).max(4096);

export const bStoreProfilesQuerySchema10Schema = z
  .number()
  .int()
  .min(1)
  .max(50);

export const rStoreProfilesQuerySchema0Schema = z.enum(["summary", "detail"]);

export const rStoreProfilesQuerySchema1Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rStoreProfilesQuerySchema2Schema = z
  .number()
  .int()
  .min(0)
  .max(9007199254740991);

export const rStoreProfilesQuerySchema3Schema = z
  .number()
  .int()
  .min(0)
  .max(9007199254740991);

export const rStoreProfilesQuerySchema4Schema = z
  .number()
  .int()
  .min(0)
  .max(9007199254740991);

export const rStoreProfilesQuerySchema8Schema = z.string().min(1).max(32);

export const rStoreProfilesQuerySchema9Schema = z
  .string()
  .regex(new RegExp("^(?:0|[1-9]\\d{0,9})(?:\\.\\d{1,2})?$"));

export const rStoreProfilesQuerySchema7Schema = z.strictObject({
  id: rStoreProfilesQuerySchema8Schema,
  metric: z.enum(["buildingAreaM2", "usableAreaM2"]),
  effectiveFrom: rStoreProfilesQuerySchema1Schema,
  areaM2: z.union([rStoreProfilesQuerySchema9Schema, z.null()]),
});

export const rStoreProfilesQuerySchema10Schema = z.union([
  z.number().int().min(1).max(65535),
  z.null(),
]);

export const rStoreProfilesQuerySchema11Schema = z.union([
  z.string().min(1).max(64),
  z.null(),
]);

export const rStoreProfilesQuerySchema12Schema = z.union([
  z.string().min(1).max(64),
  z.null(),
]);

export const rStoreProfilesQuerySchema13Schema = z.union([
  z.string().min(1).max(64),
  z.null(),
]);

export const rStoreProfilesQuerySchema14Schema = z.union([
  z.string().min(1).max(255),
  z.null(),
]);

export const rStoreProfilesQuerySchema15Schema = z.union([
  z.string().min(1).max(255),
  z.null(),
]);

export const rStoreProfilesQuerySchema16Schema = z.union([
  z.string().min(1).max(32),
  z.null(),
]);

export const rStoreProfilesQuerySchema17Schema = z.union([
  z.string().min(1).max(64),
  z.null(),
]);

export const rStoreProfilesQuerySchema18Schema = z.union([
  z.string().min(1).max(1000),
  z.null(),
]);

export const rStoreProfilesQuerySchema19Schema = z.union([
  z.string().regex(new RegExp("^-?(?:0|[1-9]\\d?)(?:\\.\\d{1,7})?$")),
  z.null(),
]);

export const rStoreProfilesQuerySchema20Schema = z.union([
  z.string().regex(new RegExp("^-?(?:0|[1-9]\\d{0,2})(?:\\.\\d{1,7})?$")),
  z.null(),
]);

export const rStoreProfilesQuerySchema21Schema = z.union([
  z.enum(["gcj02", "bd09", "wgs84"]),
  z.null(),
]);

export const rStoreProfilesQuerySchema22Schema = z.union([
  rStoreProfilesQuerySchema9Schema,
  z.null(),
]);

export const rStoreProfilesQuerySchema23Schema = z.union([
  rStoreProfilesQuerySchema9Schema,
  z.null(),
]);

export const rStoreProfilesQuerySchema24Schema = z.strictObject({
  id: rStoreProfilesQuerySchema8Schema,
  voidedAt: z.union([
    z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
    z.null(),
  ]),
  rentPerSqmDay: z
    .string()
    .regex(new RegExp("^(?:0|[1-9]\\d{0,7})(?:\\.\\d{1,4})?$")),
  effectiveFrom: rStoreProfilesQuerySchema1Schema,
  note: z.union([z.string().min(1).max(1000), z.null()]),
});

export const rStoreProfilesQuerySchema26Schema = z
  .string()
  .regex(new RegExp("^(?:[01]\\d|2[0-3]):[0-5]\\d$"));

export const rStoreProfilesQuerySchema25Schema = z.strictObject({
  startTime: rStoreProfilesQuerySchema26Schema,
  endTime: rStoreProfilesQuerySchema26Schema,
  endDay: z.enum(["same_day", "next_day"]),
  effectiveFrom: z.union([
    z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
        ),
      ),
    z.null(),
  ]),
  version: z.union([
    z.string().max(20).regex(new RegExp("^(0|[1-9]\\d*)$")),
    z.null(),
  ]),
});

export const rStoreProfilesQuerySchema27Schema = z.strictObject({
  id: rStoreProfilesQuerySchema8Schema,
  kind: z.enum(["floor_plan"]),
  title: z.union([z.string().min(1).max(255), z.null()]),
  originalFileName: z.string().min(1).max(512),
  contentType: z.enum([
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ]),
  byteSize: z.number().int().min(1).max(52428800),
  checksumSha256: z.string().regex(new RegExp("^[a-f0-9]{64}$")),
  createdAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
      ),
    ),
});

export const rStoreProfilesQuerySchema6Schema = z.strictObject({
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  officialName: z.string().min(1).max(255),
  historical: z.boolean(),
  attachmentCount: z.number().int().min(0).max(9007199254740991),
  buildingAreaEffectiveFrom: z.union([
    rStoreProfilesQuerySchema1Schema,
    z.null(),
  ]),
  usableAreaEffectiveFrom: z.union([
    rStoreProfilesQuerySchema1Schema,
    z.null(),
  ]),
  areaHistory: z.array(rStoreProfilesQuerySchema7Schema).max(50),
  profile: z.union([
    z.strictObject({
      floorCount: rStoreProfilesQuerySchema10Schema,
      province: rStoreProfilesQuerySchema11Schema,
      city: rStoreProfilesQuerySchema12Schema,
      district: rStoreProfilesQuerySchema13Schema,
      streetAddress: rStoreProfilesQuerySchema14Schema,
      buildingName: rStoreProfilesQuerySchema15Schema,
      floorLabel: rStoreProfilesQuerySchema16Schema,
      unitLabel: rStoreProfilesQuerySchema17Schema,
      entranceNote: rStoreProfilesQuerySchema18Schema,
      latitude: rStoreProfilesQuerySchema19Schema,
      longitude: rStoreProfilesQuerySchema20Schema,
      coordinateSystem: rStoreProfilesQuerySchema21Schema,
      buildingAreaM2: rStoreProfilesQuerySchema22Schema,
      usableAreaM2: rStoreProfilesQuerySchema23Schema,
    }),
    z.null(),
  ]),
  currentRent: z.union([rStoreProfilesQuerySchema24Schema, z.null()]),
  businessDay: rStoreProfilesQuerySchema25Schema.optional(),
  businessDayHistory: z
    .array(rStoreProfilesQuerySchema25Schema)
    .max(50)
    .optional(),
  rentHistory: z.array(rStoreProfilesQuerySchema24Schema).max(50),
  attachments: z.array(rStoreProfilesQuerySchema27Schema).max(50),
  canWrite: z.boolean(),
  version: z.union([
    z.string().max(20).regex(new RegExp("^(0|[1-9]\\d*)$")),
    z.null(),
  ]),
});

export const rStoreProfilesQuerySchema5Schema = z
  .array(rStoreProfilesQuerySchema6Schema)
  .max(50);

export const rStoreProfilesQuerySchema28Schema = z.union([
  z.string().min(1).max(4096),
  z.null(),
]);

export const bStoreProfilesRentSaveSchema0Schema = z
  .string()
  .max(20)
  .regex(new RegExp("^(0|[1-9]\\d*)$"));

export const bStoreProfilesRentSaveSchema1Schema = z.string().min(1).max(32);

export const bStoreProfilesSaveSchema0Schema = z.string().min(1).max(128);

export const bStoreProfilesSaveSchema1Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bStoreProfilesSaveSchema3Schema = z
  .string()
  .max(20)
  .regex(new RegExp("^(0|[1-9]\\d*)$"));

export const bStoreProfilesSaveSchema2Schema = z.union([
  bStoreProfilesSaveSchema3Schema,
  z.null(),
]);

export const bStoreProfilesSaveSchema4Schema = z.union([
  z.number().int().min(1).max(65535),
  z.null(),
]);

export const bStoreProfilesSaveSchema5Schema = z.union([
  z.string().min(1).max(64),
  z.null(),
]);

export const bStoreProfilesSaveSchema6Schema = z.union([
  z.string().min(1).max(64),
  z.null(),
]);

export const bStoreProfilesSaveSchema7Schema = z.union([
  z.string().min(1).max(64),
  z.null(),
]);

export const bStoreProfilesSaveSchema8Schema = z.union([
  z.string().min(1).max(255),
  z.null(),
]);

export const bStoreProfilesSaveSchema9Schema = z.union([
  z.string().min(1).max(255),
  z.null(),
]);

export const bStoreProfilesSaveSchema10Schema = z.union([
  z.string().min(1).max(32),
  z.null(),
]);

export const bStoreProfilesSaveSchema11Schema = z.union([
  z.string().min(1).max(64),
  z.null(),
]);

export const bStoreProfilesSaveSchema12Schema = z.union([
  z.string().min(1).max(1000),
  z.null(),
]);

export const bStoreProfilesSaveSchema13Schema = z.union([
  z.string().regex(new RegExp("^-?(?:0|[1-9]\\d?)(?:\\.\\d{1,7})?$")),
  z.null(),
]);

export const bStoreProfilesSaveSchema14Schema = z.union([
  z.string().regex(new RegExp("^-?(?:0|[1-9]\\d{0,2})(?:\\.\\d{1,7})?$")),
  z.null(),
]);

export const bStoreProfilesSaveSchema15Schema = z.union([
  z.enum(["gcj02", "bd09", "wgs84"]),
  z.null(),
]);

export const rStoreProfilesSaveSchema0Schema = z.union([
  z.number().int().min(1).max(65535),
  z.null(),
]);

export const rStoreProfilesSaveSchema1Schema = z.union([
  z.string().min(1).max(64),
  z.null(),
]);

export const rStoreProfilesSaveSchema2Schema = z.union([
  z.string().min(1).max(64),
  z.null(),
]);

export const rStoreProfilesSaveSchema3Schema = z.union([
  z.string().min(1).max(64),
  z.null(),
]);

export const rStoreProfilesSaveSchema4Schema = z.union([
  z.string().min(1).max(255),
  z.null(),
]);

export const rStoreProfilesSaveSchema5Schema = z.union([
  z.string().min(1).max(255),
  z.null(),
]);

export const rStoreProfilesSaveSchema6Schema = z.union([
  z.string().min(1).max(32),
  z.null(),
]);

export const rStoreProfilesSaveSchema7Schema = z.union([
  z.string().min(1).max(64),
  z.null(),
]);

export const rStoreProfilesSaveSchema8Schema = z.union([
  z.string().min(1).max(1000),
  z.null(),
]);

export const rStoreProfilesSaveSchema9Schema = z.union([
  z.string().regex(new RegExp("^-?(?:0|[1-9]\\d?)(?:\\.\\d{1,7})?$")),
  z.null(),
]);

export const rStoreProfilesSaveSchema10Schema = z.union([
  z.string().regex(new RegExp("^-?(?:0|[1-9]\\d{0,2})(?:\\.\\d{1,7})?$")),
  z.null(),
]);

export const rStoreProfilesSaveSchema11Schema = z.union([
  z.enum(["gcj02", "bd09", "wgs84"]),
  z.null(),
]);

export const rWorkflowsGetEnterpriseWorkflowSchema0Schema = z
  .string()
  .min(1)
  .max(64)
  .regex(new RegExp("^[A-Za-z0-9_-]+$"));

export const rWorkflowsGetEnterpriseWorkflowSchema1Schema = z
  .number()
  .int()
  .min(0)
  .max(4294967295);

export const rWorkflowsGetEnterpriseWorkflowSchema2Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const rWorkflowsGetEnterpriseWorkflowSchema4Schema = z.literal(1);

export const rWorkflowsGetEnterpriseWorkflowSchema6Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsGetEnterpriseWorkflowSchema5Schema = z
  .array(rWorkflowsGetEnterpriseWorkflowSchema6Schema)
  .min(1)
  .max(2000);

export const rWorkflowsGetEnterpriseWorkflowSchema7Schema =
  z.literal("action_required");

export const rWorkflowsGetEnterpriseWorkflowSchema8Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsGetEnterpriseWorkflowSchema9Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsGetEnterpriseWorkflowSchema11Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsGetEnterpriseWorkflowSchema10Schema =
  rWorkflowsGetEnterpriseWorkflowSchema11Schema;

export const rWorkflowsGetEnterpriseWorkflowSchema14Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rWorkflowsGetEnterpriseWorkflowSchema15Schema = z
  .string()
  .min(1)
  .max(1024);

export const rWorkflowsGetEnterpriseWorkflowSchema16Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsGetEnterpriseWorkflowSchema17Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsGetEnterpriseWorkflowSchema13Schema = z.strictObject({
  storeId: rWorkflowsGetEnterpriseWorkflowSchema14Schema,
  storeName: z.string().min(1).max(255),
  paths: z.array(rWorkflowsGetEnterpriseWorkflowSchema15Schema).min(1).max(100),
  orgCodes: z
    .array(rWorkflowsGetEnterpriseWorkflowSchema16Schema)
    .min(1)
    .max(100)
    .optional(),
  fromDay: rWorkflowsGetEnterpriseWorkflowSchema17Schema,
  untilDay: rWorkflowsGetEnterpriseWorkflowSchema17Schema.optional(),
});

export const rWorkflowsGetEnterpriseWorkflowSchema12Schema = z
  .array(rWorkflowsGetEnterpriseWorkflowSchema13Schema)
  .max(1000);

export const rWorkflowsGetEnterpriseWorkflowSchema19Schema = z.strictObject({
  path: rWorkflowsGetEnterpriseWorkflowSchema15Schema,
  departmentId: rWorkflowsGetEnterpriseWorkflowSchema14Schema,
});

export const rWorkflowsGetEnterpriseWorkflowSchema18Schema = z
  .array(rWorkflowsGetEnterpriseWorkflowSchema19Schema)
  .max(2000);

export const rWorkflowsGetEnterpriseWorkflowSchema20Schema = z.boolean();

export const rWorkflowsGetEnterpriseWorkflowSchema21Schema =
  rWorkflowsGetEnterpriseWorkflowSchema0Schema;

export const rWorkflowsGetEnterpriseWorkflowSchema24Schema = z
  .string()
  .regex(new RegExp("^[A-Za-z0-9._:@-]{1,128}$"));

export const rWorkflowsGetEnterpriseWorkflowSchema25Schema = z.enum([
  "single",
  "group",
]);

export const rWorkflowsGetEnterpriseWorkflowSchema23Schema = z.strictObject({
  chatId: rWorkflowsGetEnterpriseWorkflowSchema24Schema,
  chatType: rWorkflowsGetEnterpriseWorkflowSchema25Schema,
});

export const rWorkflowsGetEnterpriseWorkflowSchema22Schema = z
  .array(rWorkflowsGetEnterpriseWorkflowSchema23Schema)
  .max(20);

export const rWorkflowsGetEnterpriseWorkflowSchema26Schema = z.enum([
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
  "item_sales",
  "coupon_redemptions",
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
]);

export const rWorkflowsGetEnterpriseWorkflowSchema3Schema = z.strictObject({
  schemaVersion: rWorkflowsGetEnterpriseWorkflowSchema4Schema,
  storeNames: rWorkflowsGetEnterpriseWorkflowSchema5Schema,
  notificationPolicy: rWorkflowsGetEnterpriseWorkflowSchema7Schema,
  type: z.literal("meituan-daily-ingestion"),
  lecai: z
    .strictObject({
      companyRef: rWorkflowsGetEnterpriseWorkflowSchema8Schema,
      accountRef: rWorkflowsGetEnterpriseWorkflowSchema9Schema.optional(),
      companyName: rWorkflowsGetEnterpriseWorkflowSchema10Schema.optional(),
      stores: rWorkflowsGetEnterpriseWorkflowSchema12Schema,
      departments: rWorkflowsGetEnterpriseWorkflowSchema18Schema,
    })
    .optional(),
  wecomNotification: z
    .strictObject({
      enabled: rWorkflowsGetEnterpriseWorkflowSchema20Schema,
      botId: rWorkflowsGetEnterpriseWorkflowSchema21Schema.optional(),
      targets: rWorkflowsGetEnterpriseWorkflowSchema22Schema,
    })
    .optional(),
  menuVersion: z.literal(1).optional(),
  hqAccountRef: rWorkflowsGetEnterpriseWorkflowSchema6Schema.optional(),
  datasets: z
    .array(rWorkflowsGetEnterpriseWorkflowSchema26Schema)
    .min(1)
    .max(12),
  orderScope: z.literal("settled_only"),
  cleanupPolicy: z.literal("confirmed_files_only"),
});

export const rWorkflowsGetEnterpriseWorkflowSchema29Schema = z.enum([
  "meituan_erp",
  "meituan_reviews",
]);

export const rWorkflowsGetEnterpriseWorkflowSchema30Schema = z.enum([
  "erp",
  "meituan",
  "dianping",
]);

export const rWorkflowsGetEnterpriseWorkflowSchema31Schema =
  rWorkflowsGetEnterpriseWorkflowSchema6Schema;

export const rWorkflowsGetEnterpriseWorkflowSchema32Schema = z.strictObject({
  product: rWorkflowsGetEnterpriseWorkflowSchema29Schema,
  channel: rWorkflowsGetEnterpriseWorkflowSchema30Schema,
  accountRef: rWorkflowsGetEnterpriseWorkflowSchema6Schema,
  sourceStoreId: rWorkflowsGetEnterpriseWorkflowSchema31Schema.optional(),
  sourceStoreName: rWorkflowsGetEnterpriseWorkflowSchema6Schema,
});

export const rWorkflowsGetEnterpriseWorkflowSchema28Schema = z.strictObject({
  source: rWorkflowsGetEnterpriseWorkflowSchema32Schema,
  feedbackId: rWorkflowsGetEnterpriseWorkflowSchema6Schema,
  reason: z.string().min(1).max(2000),
  purpose: z.literal("exclude_source_record"),
});

export const rWorkflowsGetEnterpriseWorkflowSchema33Schema = z.enum([
  "meituan",
  "dianping",
]);

export const rWorkflowsGetEnterpriseWorkflowSchema35Schema = z.boolean();

export const rWorkflowsGetEnterpriseWorkflowSchema37Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const rWorkflowsGetEnterpriseWorkflowSchema36Schema = z
  .array(rWorkflowsGetEnterpriseWorkflowSchema37Schema)
  .max(20);

export const rWorkflowsGetEnterpriseWorkflowSchema38Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const rWorkflowsGetEnterpriseWorkflowSchema34Schema = z.strictObject({
  enabled: rWorkflowsGetEnterpriseWorkflowSchema35Schema,
  recipients: rWorkflowsGetEnterpriseWorkflowSchema36Schema,
  allowedSender: rWorkflowsGetEnterpriseWorkflowSchema38Schema.optional(),
});

export const rWorkflowsGetEnterpriseWorkflowSchema39Schema = z.boolean();

export const rWorkflowsGetEnterpriseWorkflowSchema41Schema = z.strictObject({
  storeNames: rWorkflowsGetEnterpriseWorkflowSchema5Schema,
  botId: rWorkflowsGetEnterpriseWorkflowSchema0Schema,
  targets: rWorkflowsGetEnterpriseWorkflowSchema22Schema,
});

export const rWorkflowsGetEnterpriseWorkflowSchema40Schema = z
  .array(rWorkflowsGetEnterpriseWorkflowSchema41Schema)
  .max(100);

export const rWorkflowsGetEnterpriseWorkflowSchema27Schema = z.strictObject({
  schemaVersion: rWorkflowsGetEnterpriseWorkflowSchema4Schema,
  storeNames: rWorkflowsGetEnterpriseWorkflowSchema5Schema,
  notificationPolicy: rWorkflowsGetEnterpriseWorkflowSchema7Schema,
  type: z.literal("meituan-review-operations"),
  executionPolicy: z.strictObject({
    id: z.literal("verified-review-operations"),
    version: z.literal(1),
  }),
  ignoredReviewIdentities: z
    .array(rWorkflowsGetEnterpriseWorkflowSchema28Schema)
    .max(2000),
  channels: z
    .array(rWorkflowsGetEnterpriseWorkflowSchema33Schema)
    .min(1)
    .max(2),
  publication: z.strictObject({
    enabled: z.boolean(),
    storeNames: z.array(rWorkflowsGetEnterpriseWorkflowSchema6Schema).max(2000),
  }),
  brandFacts: z.string().max(20000),
  tone: z.string().max(2000),
  draftNotification: rWorkflowsGetEnterpriseWorkflowSchema34Schema,
  wecomNotification: z
    .strictObject({
      enabled: rWorkflowsGetEnterpriseWorkflowSchema39Schema,
      rules: rWorkflowsGetEnterpriseWorkflowSchema40Schema,
    })
    .optional(),
  cleanupPolicy: z.literal("complete_run_only"),
});

export const rWorkflowsGetEnterpriseWorkflowSchema43Schema = z.strictObject({
  name: rWorkflowsGetEnterpriseWorkflowSchema6Schema,
  storeNames: rWorkflowsGetEnterpriseWorkflowSchema5Schema,
});

export const rWorkflowsGetEnterpriseWorkflowSchema44Schema = z.boolean();

export const rWorkflowsGetEnterpriseWorkflowSchema45Schema =
  rWorkflowsGetEnterpriseWorkflowSchema24Schema;

export const rWorkflowsGetEnterpriseWorkflowSchema46Schema = z.enum([
  "host",
  "server",
]);

export const rWorkflowsGetEnterpriseWorkflowSchema47Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsGetEnterpriseWorkflowSchema42Schema = z.strictObject({
  schemaVersion: rWorkflowsGetEnterpriseWorkflowSchema4Schema,
  storeNames: rWorkflowsGetEnterpriseWorkflowSchema5Schema,
  notificationPolicy: rWorkflowsGetEnterpriseWorkflowSchema7Schema,
  type: z.literal("weekly-business-report"),
  groups: z.array(rWorkflowsGetEnterpriseWorkflowSchema43Schema).max(100),
  delivery: rWorkflowsGetEnterpriseWorkflowSchema34Schema,
  wecomDelivery: z
    .strictObject({
      enabled: rWorkflowsGetEnterpriseWorkflowSchema44Schema,
      botId: rWorkflowsGetEnterpriseWorkflowSchema45Schema.optional(),
      mode: rWorkflowsGetEnterpriseWorkflowSchema46Schema.optional(),
      effectiveFrom: rWorkflowsGetEnterpriseWorkflowSchema47Schema.optional(),
      targets: rWorkflowsGetEnterpriseWorkflowSchema22Schema,
    })
    .optional(),
  cleanupPolicy: z.literal("retain_final_report"),
});

export const rWorkflowsGetEnterpriseWorkflowSchema48Schema = z.literal(1);

export const rWorkflowsGetEnterpriseWorkflowSchema49Schema =
  z.literal("Asia/Shanghai");

export const rWorkflowsGetEnterpriseWorkflowSchema51Schema = z.strictObject({
  product: z.enum(["meituan_erp", "meituan_reviews"]),
  accountRef: rWorkflowsGetEnterpriseWorkflowSchema6Schema,
  displayName: rWorkflowsGetEnterpriseWorkflowSchema6Schema,
  sourceEnterpriseName: rWorkflowsGetEnterpriseWorkflowSchema6Schema,
  sourceGroupName: rWorkflowsGetEnterpriseWorkflowSchema6Schema.optional(),
});

export const rWorkflowsGetEnterpriseWorkflowSchema50Schema = z
  .array(rWorkflowsGetEnterpriseWorkflowSchema51Schema)
  .max(100);

export const rWorkflowsGetEnterpriseWorkflowSchema53Schema = z.strictObject({
  source: rWorkflowsGetEnterpriseWorkflowSchema32Schema,
  storeName: rWorkflowsGetEnterpriseWorkflowSchema6Schema,
});

export const rWorkflowsGetEnterpriseWorkflowSchema52Schema = z
  .array(rWorkflowsGetEnterpriseWorkflowSchema53Schema)
  .max(2000);

export const rWorkflowsGetEnterpriseWorkflowSchema55Schema = z.strictObject({
  source: rWorkflowsGetEnterpriseWorkflowSchema32Schema,
  reason: z.string().min(1).max(2000),
});

export const rWorkflowsGetEnterpriseWorkflowSchema54Schema = z
  .array(rWorkflowsGetEnterpriseWorkflowSchema55Schema)
  .max(2000);

export const rWorkflowsGetEnterpriseWorkflowSchema56Schema = z.strictObject({
  code: z.string().min(1).max(128),
  path: rWorkflowsGetEnterpriseWorkflowSchema15Schema,
  departments: z.array(rWorkflowsGetEnterpriseWorkflowSchema15Schema).max(1000),
});

export const rWorkflowsGetEnterpriseWorkflowSchema59Schema =
  rWorkflowsGetEnterpriseWorkflowSchema6Schema;

export const rWorkflowsGetEnterpriseWorkflowSchema60Schema = z.strictObject({
  chatId: rWorkflowsGetEnterpriseWorkflowSchema24Schema,
  chatType: rWorkflowsGetEnterpriseWorkflowSchema25Schema,
  displayName: rWorkflowsGetEnterpriseWorkflowSchema59Schema,
});

export const rWorkflowsGetEnterpriseWorkflowSchema58Schema = z.strictObject({
  botId: rWorkflowsGetEnterpriseWorkflowSchema24Schema,
  displayName: rWorkflowsGetEnterpriseWorkflowSchema59Schema,
  targets: z.array(rWorkflowsGetEnterpriseWorkflowSchema60Schema).max(200),
});

export const rWorkflowsGetEnterpriseWorkflowSchema57Schema = z.strictObject({
  discoveredAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
      ),
    ),
  bots: z.array(rWorkflowsGetEnterpriseWorkflowSchema58Schema).max(10),
  installationId: rWorkflowsGetEnterpriseWorkflowSchema0Schema,
  deviceAlias: rWorkflowsGetEnterpriseWorkflowSchema6Schema,
});

export const bWorkflowsGetWorkflowStatusSchema0Schema = z.literal(true);

export const bWorkflowsGetWorkflowStatusSchema1Schema = z
  .string()
  .min(1)
  .max(64)
  .regex(new RegExp("^[A-Za-z0-9_-]+$"));

export const bWorkflowsGetWorkflowStatusSchema2Schema =
  bWorkflowsGetWorkflowStatusSchema1Schema;

export const bWorkflowsGetWorkflowStatusSchema3Schema = z
  .number()
  .int()
  .min(1)
  .max(100);

export const bWorkflowsGetWorkflowStatusSchema4Schema =
  bWorkflowsGetWorkflowStatusSchema1Schema;

export const bWorkflowsGetWorkflowStatusSchema5Schema =
  bWorkflowsGetWorkflowStatusSchema1Schema;

export const bWorkflowsGetWorkflowStatusSchema6Schema =
  bWorkflowsGetWorkflowStatusSchema1Schema;

export const bWorkflowsGetWorkflowStatusSchema7Schema = z.strictObject({
  summaryHash: z.string().regex(new RegExp("^[a-f0-9]{64}$")),
  offset: z.number().int().min(0).lt(204800),
});

export const rWorkflowsGetWorkflowStatusSchema0Schema = z
  .string()
  .min(1)
  .max(64)
  .regex(new RegExp("^[A-Za-z0-9_-]+$"));

export const rWorkflowsGetWorkflowStatusSchema1Schema = z.enum([
  "meituan-daily-ingestion",
  "meituan-review-operations",
  "weekly-business-report",
]);

export const rWorkflowsGetWorkflowStatusSchema2Schema = z
  .number()
  .int()
  .min(0)
  .max(4294967295);

export const rWorkflowsGetWorkflowStatusSchema3Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const rWorkflowsGetWorkflowStatusSchema6Schema = z.literal(1);

export const rWorkflowsGetWorkflowStatusSchema8Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsGetWorkflowStatusSchema7Schema = z
  .array(rWorkflowsGetWorkflowStatusSchema8Schema)
  .min(1)
  .max(2000);

export const rWorkflowsGetWorkflowStatusSchema9Schema =
  z.literal("action_required");

export const rWorkflowsGetWorkflowStatusSchema10Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsGetWorkflowStatusSchema11Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsGetWorkflowStatusSchema13Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsGetWorkflowStatusSchema12Schema =
  rWorkflowsGetWorkflowStatusSchema13Schema;

export const rWorkflowsGetWorkflowStatusSchema16Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rWorkflowsGetWorkflowStatusSchema17Schema = z
  .string()
  .min(1)
  .max(1024);

export const rWorkflowsGetWorkflowStatusSchema18Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsGetWorkflowStatusSchema19Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsGetWorkflowStatusSchema15Schema = z.strictObject({
  storeId: rWorkflowsGetWorkflowStatusSchema16Schema,
  storeName: z.string().min(1).max(255),
  paths: z.array(rWorkflowsGetWorkflowStatusSchema17Schema).min(1).max(100),
  orgCodes: z
    .array(rWorkflowsGetWorkflowStatusSchema18Schema)
    .min(1)
    .max(100)
    .optional(),
  fromDay: rWorkflowsGetWorkflowStatusSchema19Schema,
  untilDay: rWorkflowsGetWorkflowStatusSchema19Schema.optional(),
});

export const rWorkflowsGetWorkflowStatusSchema14Schema = z
  .array(rWorkflowsGetWorkflowStatusSchema15Schema)
  .max(1000);

export const rWorkflowsGetWorkflowStatusSchema21Schema = z.strictObject({
  path: rWorkflowsGetWorkflowStatusSchema17Schema,
  departmentId: rWorkflowsGetWorkflowStatusSchema16Schema,
});

export const rWorkflowsGetWorkflowStatusSchema20Schema = z
  .array(rWorkflowsGetWorkflowStatusSchema21Schema)
  .max(2000);

export const rWorkflowsGetWorkflowStatusSchema22Schema = z.boolean();

export const rWorkflowsGetWorkflowStatusSchema23Schema =
  rWorkflowsGetWorkflowStatusSchema0Schema;

export const rWorkflowsGetWorkflowStatusSchema26Schema = z
  .string()
  .regex(new RegExp("^[A-Za-z0-9._:@-]{1,128}$"));

export const rWorkflowsGetWorkflowStatusSchema27Schema = z.enum([
  "single",
  "group",
]);

export const rWorkflowsGetWorkflowStatusSchema25Schema = z.strictObject({
  chatId: rWorkflowsGetWorkflowStatusSchema26Schema,
  chatType: rWorkflowsGetWorkflowStatusSchema27Schema,
});

export const rWorkflowsGetWorkflowStatusSchema24Schema = z
  .array(rWorkflowsGetWorkflowStatusSchema25Schema)
  .max(20);

export const rWorkflowsGetWorkflowStatusSchema28Schema = z.enum([
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
  "item_sales",
  "coupon_redemptions",
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
]);

export const rWorkflowsGetWorkflowStatusSchema5Schema = z.strictObject({
  schemaVersion: rWorkflowsGetWorkflowStatusSchema6Schema,
  storeNames: rWorkflowsGetWorkflowStatusSchema7Schema,
  notificationPolicy: rWorkflowsGetWorkflowStatusSchema9Schema,
  type: z.literal("meituan-daily-ingestion"),
  lecai: z
    .strictObject({
      companyRef: rWorkflowsGetWorkflowStatusSchema10Schema,
      accountRef: rWorkflowsGetWorkflowStatusSchema11Schema.optional(),
      companyName: rWorkflowsGetWorkflowStatusSchema12Schema.optional(),
      stores: rWorkflowsGetWorkflowStatusSchema14Schema,
      departments: rWorkflowsGetWorkflowStatusSchema20Schema,
    })
    .optional(),
  wecomNotification: z
    .strictObject({
      enabled: rWorkflowsGetWorkflowStatusSchema22Schema,
      botId: rWorkflowsGetWorkflowStatusSchema23Schema.optional(),
      targets: rWorkflowsGetWorkflowStatusSchema24Schema,
    })
    .optional(),
  menuVersion: z.literal(1).optional(),
  hqAccountRef: rWorkflowsGetWorkflowStatusSchema8Schema.optional(),
  datasets: z.array(rWorkflowsGetWorkflowStatusSchema28Schema).min(1).max(12),
  orderScope: z.literal("settled_only"),
  cleanupPolicy: z.literal("confirmed_files_only"),
});

export const rWorkflowsGetWorkflowStatusSchema31Schema = z.enum([
  "meituan_erp",
  "meituan_reviews",
]);

export const rWorkflowsGetWorkflowStatusSchema32Schema = z.enum([
  "erp",
  "meituan",
  "dianping",
]);

export const rWorkflowsGetWorkflowStatusSchema33Schema =
  rWorkflowsGetWorkflowStatusSchema8Schema;

export const rWorkflowsGetWorkflowStatusSchema34Schema = z.strictObject({
  product: rWorkflowsGetWorkflowStatusSchema31Schema,
  channel: rWorkflowsGetWorkflowStatusSchema32Schema,
  accountRef: rWorkflowsGetWorkflowStatusSchema8Schema,
  sourceStoreId: rWorkflowsGetWorkflowStatusSchema33Schema.optional(),
  sourceStoreName: rWorkflowsGetWorkflowStatusSchema8Schema,
});

export const rWorkflowsGetWorkflowStatusSchema30Schema = z.strictObject({
  source: rWorkflowsGetWorkflowStatusSchema34Schema,
  feedbackId: rWorkflowsGetWorkflowStatusSchema8Schema,
  reason: z.string().min(1).max(2000),
  purpose: z.literal("exclude_source_record"),
});

export const rWorkflowsGetWorkflowStatusSchema35Schema = z.enum([
  "meituan",
  "dianping",
]);

export const rWorkflowsGetWorkflowStatusSchema37Schema = z.boolean();

export const rWorkflowsGetWorkflowStatusSchema39Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const rWorkflowsGetWorkflowStatusSchema38Schema = z
  .array(rWorkflowsGetWorkflowStatusSchema39Schema)
  .max(20);

export const rWorkflowsGetWorkflowStatusSchema40Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const rWorkflowsGetWorkflowStatusSchema36Schema = z.strictObject({
  enabled: rWorkflowsGetWorkflowStatusSchema37Schema,
  recipients: rWorkflowsGetWorkflowStatusSchema38Schema,
  allowedSender: rWorkflowsGetWorkflowStatusSchema40Schema.optional(),
});

export const rWorkflowsGetWorkflowStatusSchema41Schema = z.boolean();

export const rWorkflowsGetWorkflowStatusSchema43Schema = z.strictObject({
  storeNames: rWorkflowsGetWorkflowStatusSchema7Schema,
  botId: rWorkflowsGetWorkflowStatusSchema0Schema,
  targets: rWorkflowsGetWorkflowStatusSchema24Schema,
});

export const rWorkflowsGetWorkflowStatusSchema42Schema = z
  .array(rWorkflowsGetWorkflowStatusSchema43Schema)
  .max(100);

export const rWorkflowsGetWorkflowStatusSchema29Schema = z.strictObject({
  schemaVersion: rWorkflowsGetWorkflowStatusSchema6Schema,
  storeNames: rWorkflowsGetWorkflowStatusSchema7Schema,
  notificationPolicy: rWorkflowsGetWorkflowStatusSchema9Schema,
  type: z.literal("meituan-review-operations"),
  executionPolicy: z.strictObject({
    id: z.literal("verified-review-operations"),
    version: z.literal(1),
  }),
  ignoredReviewIdentities: z
    .array(rWorkflowsGetWorkflowStatusSchema30Schema)
    .max(2000),
  channels: z.array(rWorkflowsGetWorkflowStatusSchema35Schema).min(1).max(2),
  publication: z.strictObject({
    enabled: z.boolean(),
    storeNames: z.array(rWorkflowsGetWorkflowStatusSchema8Schema).max(2000),
  }),
  brandFacts: z.string().max(20000),
  tone: z.string().max(2000),
  draftNotification: rWorkflowsGetWorkflowStatusSchema36Schema,
  wecomNotification: z
    .strictObject({
      enabled: rWorkflowsGetWorkflowStatusSchema41Schema,
      rules: rWorkflowsGetWorkflowStatusSchema42Schema,
    })
    .optional(),
  cleanupPolicy: z.literal("complete_run_only"),
});

export const rWorkflowsGetWorkflowStatusSchema45Schema = z.strictObject({
  name: rWorkflowsGetWorkflowStatusSchema8Schema,
  storeNames: rWorkflowsGetWorkflowStatusSchema7Schema,
});

export const rWorkflowsGetWorkflowStatusSchema46Schema = z.boolean();

export const rWorkflowsGetWorkflowStatusSchema47Schema =
  rWorkflowsGetWorkflowStatusSchema26Schema;

export const rWorkflowsGetWorkflowStatusSchema48Schema = z.enum([
  "host",
  "server",
]);

export const rWorkflowsGetWorkflowStatusSchema49Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsGetWorkflowStatusSchema44Schema = z.strictObject({
  schemaVersion: rWorkflowsGetWorkflowStatusSchema6Schema,
  storeNames: rWorkflowsGetWorkflowStatusSchema7Schema,
  notificationPolicy: rWorkflowsGetWorkflowStatusSchema9Schema,
  type: z.literal("weekly-business-report"),
  groups: z.array(rWorkflowsGetWorkflowStatusSchema45Schema).max(100),
  delivery: rWorkflowsGetWorkflowStatusSchema36Schema,
  wecomDelivery: z
    .strictObject({
      enabled: rWorkflowsGetWorkflowStatusSchema46Schema,
      botId: rWorkflowsGetWorkflowStatusSchema47Schema.optional(),
      mode: rWorkflowsGetWorkflowStatusSchema48Schema.optional(),
      effectiveFrom: rWorkflowsGetWorkflowStatusSchema49Schema.optional(),
      targets: rWorkflowsGetWorkflowStatusSchema24Schema,
    })
    .optional(),
  cleanupPolicy: z.literal("retain_final_report"),
});

export const rWorkflowsGetWorkflowStatusSchema4Schema = z.union([
  rWorkflowsGetWorkflowStatusSchema5Schema,
  rWorkflowsGetWorkflowStatusSchema29Schema,
  rWorkflowsGetWorkflowStatusSchema44Schema,
]);

export const rWorkflowsGetWorkflowStatusSchema51Schema = z.literal(1);

export const rWorkflowsGetWorkflowStatusSchema52Schema =
  z.literal("Asia/Shanghai");

export const rWorkflowsGetWorkflowStatusSchema54Schema = z.strictObject({
  product: z.enum(["meituan_erp", "meituan_reviews"]),
  accountRef: rWorkflowsGetWorkflowStatusSchema8Schema,
  displayName: rWorkflowsGetWorkflowStatusSchema8Schema,
  sourceEnterpriseName: rWorkflowsGetWorkflowStatusSchema8Schema,
  sourceGroupName: rWorkflowsGetWorkflowStatusSchema8Schema.optional(),
});

export const rWorkflowsGetWorkflowStatusSchema53Schema = z
  .array(rWorkflowsGetWorkflowStatusSchema54Schema)
  .max(100);

export const rWorkflowsGetWorkflowStatusSchema56Schema = z.strictObject({
  source: rWorkflowsGetWorkflowStatusSchema34Schema,
  storeName: rWorkflowsGetWorkflowStatusSchema8Schema,
});

export const rWorkflowsGetWorkflowStatusSchema55Schema = z
  .array(rWorkflowsGetWorkflowStatusSchema56Schema)
  .max(2000);

export const rWorkflowsGetWorkflowStatusSchema58Schema = z.strictObject({
  source: rWorkflowsGetWorkflowStatusSchema34Schema,
  reason: z.string().min(1).max(2000),
});

export const rWorkflowsGetWorkflowStatusSchema57Schema = z
  .array(rWorkflowsGetWorkflowStatusSchema58Schema)
  .max(2000);

export const rWorkflowsGetWorkflowStatusSchema50Schema = z.strictObject({
  schemaVersion: rWorkflowsGetWorkflowStatusSchema51Schema,
  timezone: rWorkflowsGetWorkflowStatusSchema52Schema,
  sourceAccounts: rWorkflowsGetWorkflowStatusSchema53Schema,
  storeMappings: rWorkflowsGetWorkflowStatusSchema55Schema,
  exclusions: rWorkflowsGetWorkflowStatusSchema57Schema,
});

export const rWorkflowsGetWorkflowStatusSchema59Schema = z.strictObject({
  code: z.string().min(1).max(128),
  path: rWorkflowsGetWorkflowStatusSchema17Schema,
  departments: z.array(rWorkflowsGetWorkflowStatusSchema17Schema).max(1000),
});

export const rWorkflowsGetWorkflowStatusSchema62Schema =
  rWorkflowsGetWorkflowStatusSchema8Schema;

export const rWorkflowsGetWorkflowStatusSchema63Schema = z.strictObject({
  chatId: rWorkflowsGetWorkflowStatusSchema26Schema,
  chatType: rWorkflowsGetWorkflowStatusSchema27Schema,
  displayName: rWorkflowsGetWorkflowStatusSchema62Schema,
});

export const rWorkflowsGetWorkflowStatusSchema61Schema = z.strictObject({
  botId: rWorkflowsGetWorkflowStatusSchema26Schema,
  displayName: rWorkflowsGetWorkflowStatusSchema62Schema,
  targets: z.array(rWorkflowsGetWorkflowStatusSchema63Schema).max(200),
});

export const rWorkflowsGetWorkflowStatusSchema60Schema = z.strictObject({
  discoveredAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
      ),
    ),
  bots: z.array(rWorkflowsGetWorkflowStatusSchema61Schema).max(10),
  installationId: rWorkflowsGetWorkflowStatusSchema0Schema,
  deviceAlias: rWorkflowsGetWorkflowStatusSchema8Schema,
});

export const rWorkflowsGetWorkflowStatusSchema65Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsGetWorkflowStatusSchema64Schema = z.strictObject({
  startDate: rWorkflowsGetWorkflowStatusSchema65Schema,
  endDate: rWorkflowsGetWorkflowStatusSchema65Schema,
});

export const rWorkflowsGetWorkflowStatusSchema66Schema = z.strictObject({
  actionId: z.string(),
  runId: z.string(),
  state: z.enum(["intent", "confirmed", "failed", "unknown"]),
  updatedAt: rWorkflowsGetWorkflowStatusSchema3Schema,
});

export const rWorkflowsGetWorkflowStatusSchema67Schema = z
  .string()
  .regex(new RegExp("^[a-f0-9]{64}$"));

export const rWorkflowsGetWorkflowStatusSchema68Schema = z.enum([
  "codex",
  "workbuddy",
]);

export const rWorkflowsGetWorkflowStatusSchema69Schema = z.enum([
  "macos",
  "windows",
]);

export const rWorkflowsGetWorkflowStatusSchema70Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsGetWorkflowStatusSchema71Schema =
  z.literal("Asia/Shanghai");

export const rWorkflowsGetWorkflowStatusSchema72Schema =
  rWorkflowsGetWorkflowStatusSchema8Schema;

export const rWorkflowsGetWorkflowStatusSchema73Schema = z.enum([
  "minimal",
  "low",
  "medium",
  "high",
  "xhigh",
  "max",
  "ultra",
]);

export const rWorkflowsGetWorkflowStatusSchema74Schema = z.enum([
  "paused",
  "enabled",
]);

export const rWorkflowsGetWorkflowStatusSchema75Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const rWorkflowsGetWorkflowStatusSchema76Schema =
  rWorkflowsGetWorkflowStatusSchema65Schema;

export const rWorkflowsGetWorkflowStatusSchema77Schema =
  rWorkflowsGetWorkflowStatusSchema64Schema;

export const rWorkflowsGetWorkflowStatusSchema78Schema =
  rWorkflowsGetWorkflowStatusSchema65Schema;

export const rWorkflowsGetWorkflowStatusSchema79Schema =
  rWorkflowsGetWorkflowStatusSchema0Schema;

export const rWorkflowsGetWorkflowStatusSchema80Schema = z
  .string()
  .regex(new RegExp("^\\d+\\.\\d+\\.\\d+$"));

export const rWorkflowsGetWorkflowStatusSchema81Schema = z.enum([
  "preparing",
  "collecting",
  "validating",
  "processing",
  "delivering",
  "verifying",
  "cleaning",
  "finished",
]);

export const rWorkflowsGetWorkflowStatusSchema82Schema = z.enum([
  "running",
  "succeeded",
  "partial",
  "needs_attention",
  "failed",
  "unknown",
]);

export const rWorkflowsGetWorkflowStatusSchema85Schema = z.enum([
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
  "item_sales",
  "coupon_redemptions",
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
  "coupon_redemptions_partial",
]);

export const rWorkflowsGetWorkflowStatusSchema86Schema = z.enum([
  "observed_zero",
  "no_source",
  "unreadable",
  "incomplete",
  "confirmed",
]);

export const rWorkflowsGetWorkflowStatusSchema87Schema =
  rWorkflowsGetWorkflowStatusSchema67Schema;

export const rWorkflowsGetWorkflowStatusSchema88Schema = z.strictObject({
  version: z.literal(1),
  rowCount: z.literal(0),
  complete: z.literal(true),
  accountRef: rWorkflowsGetWorkflowStatusSchema8Schema,
  sourceStoreName: rWorkflowsGetWorkflowStatusSchema8Schema,
  filters: z.enum(["all_items_sales_and_returns_unsplit", "all_coupon_events"]),
  observedAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)))$",
      ),
    ),
  confirmConflictHash: rWorkflowsGetWorkflowStatusSchema67Schema.optional(),
});

export const rWorkflowsGetWorkflowStatusSchema89Schema = z.strictObject({
  source: z.number().int().max(100000).gt(0),
  confirmed: z.number().int().min(0).max(9007199254740991),
  skipped: z.number().int().min(0).max(9007199254740991),
  pending: z.number().int().min(0).max(9007199254740991),
});

export const rWorkflowsGetWorkflowStatusSchema84Schema = z.strictObject({
  dataset: rWorkflowsGetWorkflowStatusSchema85Schema,
  storeName: rWorkflowsGetWorkflowStatusSchema8Schema,
  date: rWorkflowsGetWorkflowStatusSchema65Schema,
  status: rWorkflowsGetWorkflowStatusSchema86Schema,
  evidenceHash: rWorkflowsGetWorkflowStatusSchema87Schema.optional(),
  zeroSource: rWorkflowsGetWorkflowStatusSchema88Schema.optional(),
  receiptCounts: rWorkflowsGetWorkflowStatusSchema89Schema.optional(),
});

export const rWorkflowsGetWorkflowStatusSchema83Schema = z
  .array(rWorkflowsGetWorkflowStatusSchema84Schema)
  .max(100);

export const rWorkflowsGetWorkflowStatusSchema91Schema = z.strictObject({
  code: z.enum([
    "WORKFLOW_CONFIGURATION_REQUIRED",
    "WORKFLOW_VERSION_INCOMPATIBLE",
    "WORKFLOW_SOURCE_MAPPING_CONFLICT",
    "WORKFLOW_ADMIN_REQUIRED",
    "WORKFLOW_PERMISSION_DENIED",
    "WORKFLOW_INSTALLATION_MISMATCH",
    "WORKFLOW_BUSY",
    "WORKFLOW_CONTROL_REVOKED",
    "WORKFLOW_ACTION_UNKNOWN",
    "WORKFLOW_VERSION_CONFLICT",
    "ORDER_SCOPE_CONFLICT",
    "ORDER_SCOPE_REQUIRED",
    "WORKFLOW_SOURCE_UNAVAILABLE",
  ]),
  actionId: rWorkflowsGetWorkflowStatusSchema0Schema.optional(),
  nextStep: z.string().max(2000),
});

export const rWorkflowsGetWorkflowStatusSchema90Schema = z
  .array(rWorkflowsGetWorkflowStatusSchema91Schema)
  .max(100);

export const rWorkflowsGetWorkflowStatusSchema92Schema = z.enum([
  "pending",
  "confirmed_files_cleaned",
  "retained",
  "blocked",
]);

export const rWorkflowsGetWorkflowStatusSchema93Schema = z.strictObject({
  chatId: z.string().min(1).max(256),
  chatType: z.enum(["group", "single"]),
  part: z.enum(["message", "attachment"]),
  state: z.enum(["pending", "confirmed", "failed", "unknown", "blocked"]),
  reason: z.string().max(2000).optional(),
  actionId: rWorkflowsGetWorkflowStatusSchema0Schema.optional(),
});

export const rWorkflowsListEnterpriseWorkflowsSchema0Schema = z.strictObject({
  id: z.string(),
  version: z.string(),
  configurationSchemaVersion: z
    .number()
    .int()
    .min(-9007199254740991)
    .max(9007199254740991),
  minimumLauncherVersion: z.string(),
  workflowMail: z.literal(false).optional(),
  lecai: z.boolean().optional(),
  serverWecom: z.boolean().optional(),
});

export const rWorkflowsListEnterpriseWorkflowsSchema1Schema = z
  .string()
  .min(1)
  .max(64)
  .regex(new RegExp("^[A-Za-z0-9_-]+$"));

export const rWorkflowsListEnterpriseWorkflowsSchema2Schema = z
  .number()
  .int()
  .min(0)
  .max(4294967295);

export const rWorkflowsListEnterpriseWorkflowsSchema3Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const rWorkflowsListEnterpriseWorkflowsSchema5Schema = z.literal(1);

export const rWorkflowsListEnterpriseWorkflowsSchema7Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsListEnterpriseWorkflowsSchema6Schema = z
  .array(rWorkflowsListEnterpriseWorkflowsSchema7Schema)
  .min(1)
  .max(2000);

export const rWorkflowsListEnterpriseWorkflowsSchema8Schema =
  z.literal("action_required");

export const rWorkflowsListEnterpriseWorkflowsSchema9Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsListEnterpriseWorkflowsSchema10Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsListEnterpriseWorkflowsSchema12Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsListEnterpriseWorkflowsSchema11Schema =
  rWorkflowsListEnterpriseWorkflowsSchema12Schema;

export const rWorkflowsListEnterpriseWorkflowsSchema15Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rWorkflowsListEnterpriseWorkflowsSchema16Schema = z
  .string()
  .min(1)
  .max(1024);

export const rWorkflowsListEnterpriseWorkflowsSchema17Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsListEnterpriseWorkflowsSchema18Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsListEnterpriseWorkflowsSchema14Schema = z.strictObject({
  storeId: rWorkflowsListEnterpriseWorkflowsSchema15Schema,
  storeName: z.string().min(1).max(255),
  paths: z
    .array(rWorkflowsListEnterpriseWorkflowsSchema16Schema)
    .min(1)
    .max(100),
  orgCodes: z
    .array(rWorkflowsListEnterpriseWorkflowsSchema17Schema)
    .min(1)
    .max(100)
    .optional(),
  fromDay: rWorkflowsListEnterpriseWorkflowsSchema18Schema,
  untilDay: rWorkflowsListEnterpriseWorkflowsSchema18Schema.optional(),
});

export const rWorkflowsListEnterpriseWorkflowsSchema13Schema = z
  .array(rWorkflowsListEnterpriseWorkflowsSchema14Schema)
  .max(1000);

export const rWorkflowsListEnterpriseWorkflowsSchema20Schema = z.strictObject({
  path: rWorkflowsListEnterpriseWorkflowsSchema16Schema,
  departmentId: rWorkflowsListEnterpriseWorkflowsSchema15Schema,
});

export const rWorkflowsListEnterpriseWorkflowsSchema19Schema = z
  .array(rWorkflowsListEnterpriseWorkflowsSchema20Schema)
  .max(2000);

export const rWorkflowsListEnterpriseWorkflowsSchema21Schema = z.boolean();

export const rWorkflowsListEnterpriseWorkflowsSchema22Schema =
  rWorkflowsListEnterpriseWorkflowsSchema1Schema;

export const rWorkflowsListEnterpriseWorkflowsSchema25Schema = z
  .string()
  .regex(new RegExp("^[A-Za-z0-9._:@-]{1,128}$"));

export const rWorkflowsListEnterpriseWorkflowsSchema26Schema = z.enum([
  "single",
  "group",
]);

export const rWorkflowsListEnterpriseWorkflowsSchema24Schema = z.strictObject({
  chatId: rWorkflowsListEnterpriseWorkflowsSchema25Schema,
  chatType: rWorkflowsListEnterpriseWorkflowsSchema26Schema,
});

export const rWorkflowsListEnterpriseWorkflowsSchema23Schema = z
  .array(rWorkflowsListEnterpriseWorkflowsSchema24Schema)
  .max(20);

export const rWorkflowsListEnterpriseWorkflowsSchema27Schema = z.enum([
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
  "item_sales",
  "coupon_redemptions",
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
]);

export const rWorkflowsListEnterpriseWorkflowsSchema4Schema = z.strictObject({
  schemaVersion: rWorkflowsListEnterpriseWorkflowsSchema5Schema,
  storeNames: rWorkflowsListEnterpriseWorkflowsSchema6Schema,
  notificationPolicy: rWorkflowsListEnterpriseWorkflowsSchema8Schema,
  type: z.literal("meituan-daily-ingestion"),
  lecai: z
    .strictObject({
      companyRef: rWorkflowsListEnterpriseWorkflowsSchema9Schema,
      accountRef: rWorkflowsListEnterpriseWorkflowsSchema10Schema.optional(),
      companyName: rWorkflowsListEnterpriseWorkflowsSchema11Schema.optional(),
      stores: rWorkflowsListEnterpriseWorkflowsSchema13Schema,
      departments: rWorkflowsListEnterpriseWorkflowsSchema19Schema,
    })
    .optional(),
  wecomNotification: z
    .strictObject({
      enabled: rWorkflowsListEnterpriseWorkflowsSchema21Schema,
      botId: rWorkflowsListEnterpriseWorkflowsSchema22Schema.optional(),
      targets: rWorkflowsListEnterpriseWorkflowsSchema23Schema,
    })
    .optional(),
  menuVersion: z.literal(1).optional(),
  hqAccountRef: rWorkflowsListEnterpriseWorkflowsSchema7Schema.optional(),
  datasets: z
    .array(rWorkflowsListEnterpriseWorkflowsSchema27Schema)
    .min(1)
    .max(12),
  orderScope: z.literal("settled_only"),
  cleanupPolicy: z.literal("confirmed_files_only"),
});

export const rWorkflowsListEnterpriseWorkflowsSchema30Schema = z.enum([
  "meituan_erp",
  "meituan_reviews",
]);

export const rWorkflowsListEnterpriseWorkflowsSchema31Schema = z.enum([
  "erp",
  "meituan",
  "dianping",
]);

export const rWorkflowsListEnterpriseWorkflowsSchema32Schema =
  rWorkflowsListEnterpriseWorkflowsSchema7Schema;

export const rWorkflowsListEnterpriseWorkflowsSchema33Schema = z.strictObject({
  product: rWorkflowsListEnterpriseWorkflowsSchema30Schema,
  channel: rWorkflowsListEnterpriseWorkflowsSchema31Schema,
  accountRef: rWorkflowsListEnterpriseWorkflowsSchema7Schema,
  sourceStoreId: rWorkflowsListEnterpriseWorkflowsSchema32Schema.optional(),
  sourceStoreName: rWorkflowsListEnterpriseWorkflowsSchema7Schema,
});

export const rWorkflowsListEnterpriseWorkflowsSchema29Schema = z.strictObject({
  source: rWorkflowsListEnterpriseWorkflowsSchema33Schema,
  feedbackId: rWorkflowsListEnterpriseWorkflowsSchema7Schema,
  reason: z.string().min(1).max(2000),
  purpose: z.literal("exclude_source_record"),
});

export const rWorkflowsListEnterpriseWorkflowsSchema34Schema = z.enum([
  "meituan",
  "dianping",
]);

export const rWorkflowsListEnterpriseWorkflowsSchema36Schema = z.boolean();

export const rWorkflowsListEnterpriseWorkflowsSchema38Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const rWorkflowsListEnterpriseWorkflowsSchema37Schema = z
  .array(rWorkflowsListEnterpriseWorkflowsSchema38Schema)
  .max(20);

export const rWorkflowsListEnterpriseWorkflowsSchema39Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const rWorkflowsListEnterpriseWorkflowsSchema35Schema = z.strictObject({
  enabled: rWorkflowsListEnterpriseWorkflowsSchema36Schema,
  recipients: rWorkflowsListEnterpriseWorkflowsSchema37Schema,
  allowedSender: rWorkflowsListEnterpriseWorkflowsSchema39Schema.optional(),
});

export const rWorkflowsListEnterpriseWorkflowsSchema40Schema = z.boolean();

export const rWorkflowsListEnterpriseWorkflowsSchema42Schema = z.strictObject({
  storeNames: rWorkflowsListEnterpriseWorkflowsSchema6Schema,
  botId: rWorkflowsListEnterpriseWorkflowsSchema1Schema,
  targets: rWorkflowsListEnterpriseWorkflowsSchema23Schema,
});

export const rWorkflowsListEnterpriseWorkflowsSchema41Schema = z
  .array(rWorkflowsListEnterpriseWorkflowsSchema42Schema)
  .max(100);

export const rWorkflowsListEnterpriseWorkflowsSchema28Schema = z.strictObject({
  schemaVersion: rWorkflowsListEnterpriseWorkflowsSchema5Schema,
  storeNames: rWorkflowsListEnterpriseWorkflowsSchema6Schema,
  notificationPolicy: rWorkflowsListEnterpriseWorkflowsSchema8Schema,
  type: z.literal("meituan-review-operations"),
  executionPolicy: z.strictObject({
    id: z.literal("verified-review-operations"),
    version: z.literal(1),
  }),
  ignoredReviewIdentities: z
    .array(rWorkflowsListEnterpriseWorkflowsSchema29Schema)
    .max(2000),
  channels: z
    .array(rWorkflowsListEnterpriseWorkflowsSchema34Schema)
    .min(1)
    .max(2),
  publication: z.strictObject({
    enabled: z.boolean(),
    storeNames: z
      .array(rWorkflowsListEnterpriseWorkflowsSchema7Schema)
      .max(2000),
  }),
  brandFacts: z.string().max(20000),
  tone: z.string().max(2000),
  draftNotification: rWorkflowsListEnterpriseWorkflowsSchema35Schema,
  wecomNotification: z
    .strictObject({
      enabled: rWorkflowsListEnterpriseWorkflowsSchema40Schema,
      rules: rWorkflowsListEnterpriseWorkflowsSchema41Schema,
    })
    .optional(),
  cleanupPolicy: z.literal("complete_run_only"),
});

export const rWorkflowsListEnterpriseWorkflowsSchema44Schema = z.strictObject({
  name: rWorkflowsListEnterpriseWorkflowsSchema7Schema,
  storeNames: rWorkflowsListEnterpriseWorkflowsSchema6Schema,
});

export const rWorkflowsListEnterpriseWorkflowsSchema45Schema = z.boolean();

export const rWorkflowsListEnterpriseWorkflowsSchema46Schema =
  rWorkflowsListEnterpriseWorkflowsSchema25Schema;

export const rWorkflowsListEnterpriseWorkflowsSchema47Schema = z.enum([
  "host",
  "server",
]);

export const rWorkflowsListEnterpriseWorkflowsSchema48Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsListEnterpriseWorkflowsSchema43Schema = z.strictObject({
  schemaVersion: rWorkflowsListEnterpriseWorkflowsSchema5Schema,
  storeNames: rWorkflowsListEnterpriseWorkflowsSchema6Schema,
  notificationPolicy: rWorkflowsListEnterpriseWorkflowsSchema8Schema,
  type: z.literal("weekly-business-report"),
  groups: z.array(rWorkflowsListEnterpriseWorkflowsSchema44Schema).max(100),
  delivery: rWorkflowsListEnterpriseWorkflowsSchema35Schema,
  wecomDelivery: z
    .strictObject({
      enabled: rWorkflowsListEnterpriseWorkflowsSchema45Schema,
      botId: rWorkflowsListEnterpriseWorkflowsSchema46Schema.optional(),
      mode: rWorkflowsListEnterpriseWorkflowsSchema47Schema.optional(),
      effectiveFrom: rWorkflowsListEnterpriseWorkflowsSchema48Schema.optional(),
      targets: rWorkflowsListEnterpriseWorkflowsSchema23Schema,
    })
    .optional(),
  cleanupPolicy: z.literal("retain_final_report"),
});

export const rWorkflowsListEnterpriseWorkflowsSchema49Schema = z.literal(1);

export const rWorkflowsListEnterpriseWorkflowsSchema50Schema =
  z.literal("Asia/Shanghai");

export const rWorkflowsListEnterpriseWorkflowsSchema52Schema = z.strictObject({
  product: z.enum(["meituan_erp", "meituan_reviews"]),
  accountRef: rWorkflowsListEnterpriseWorkflowsSchema7Schema,
  displayName: rWorkflowsListEnterpriseWorkflowsSchema7Schema,
  sourceEnterpriseName: rWorkflowsListEnterpriseWorkflowsSchema7Schema,
  sourceGroupName: rWorkflowsListEnterpriseWorkflowsSchema7Schema.optional(),
});

export const rWorkflowsListEnterpriseWorkflowsSchema51Schema = z
  .array(rWorkflowsListEnterpriseWorkflowsSchema52Schema)
  .max(100);

export const rWorkflowsListEnterpriseWorkflowsSchema54Schema = z.strictObject({
  source: rWorkflowsListEnterpriseWorkflowsSchema33Schema,
  storeName: rWorkflowsListEnterpriseWorkflowsSchema7Schema,
});

export const rWorkflowsListEnterpriseWorkflowsSchema53Schema = z
  .array(rWorkflowsListEnterpriseWorkflowsSchema54Schema)
  .max(2000);

export const rWorkflowsListEnterpriseWorkflowsSchema56Schema = z.strictObject({
  source: rWorkflowsListEnterpriseWorkflowsSchema33Schema,
  reason: z.string().min(1).max(2000),
});

export const rWorkflowsListEnterpriseWorkflowsSchema55Schema = z
  .array(rWorkflowsListEnterpriseWorkflowsSchema56Schema)
  .max(2000);

export const rWorkflowsListEnterpriseWorkflowsSchema57Schema = z.strictObject({
  code: z.string().min(1).max(128),
  path: rWorkflowsListEnterpriseWorkflowsSchema16Schema,
  departments: z
    .array(rWorkflowsListEnterpriseWorkflowsSchema16Schema)
    .max(1000),
});

export const rWorkflowsListEnterpriseWorkflowsSchema60Schema =
  rWorkflowsListEnterpriseWorkflowsSchema7Schema;

export const rWorkflowsListEnterpriseWorkflowsSchema61Schema = z.strictObject({
  chatId: rWorkflowsListEnterpriseWorkflowsSchema25Schema,
  chatType: rWorkflowsListEnterpriseWorkflowsSchema26Schema,
  displayName: rWorkflowsListEnterpriseWorkflowsSchema60Schema,
});

export const rWorkflowsListEnterpriseWorkflowsSchema59Schema = z.strictObject({
  botId: rWorkflowsListEnterpriseWorkflowsSchema25Schema,
  displayName: rWorkflowsListEnterpriseWorkflowsSchema60Schema,
  targets: z.array(rWorkflowsListEnterpriseWorkflowsSchema61Schema).max(200),
});

export const rWorkflowsListEnterpriseWorkflowsSchema58Schema = z.strictObject({
  discoveredAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
      ),
    ),
  bots: z.array(rWorkflowsListEnterpriseWorkflowsSchema59Schema).max(10),
  installationId: rWorkflowsListEnterpriseWorkflowsSchema1Schema,
  deviceAlias: rWorkflowsListEnterpriseWorkflowsSchema7Schema,
});

export const bWorkflowsManageWorkflowInstallationSchema0Schema = z
  .string()
  .min(1)
  .max(64)
  .regex(new RegExp("^[A-Za-z0-9_-]+$"));

export const bWorkflowsManageWorkflowInstallationSchema1Schema = z
  .number()
  .int()
  .min(0)
  .max(4294967295);

export const bWorkflowsManageWorkflowInstallationSchema5Schema = z
  .string()
  .regex(new RegExp("^[a-f0-9]{64}$"));

export const bWorkflowsManageWorkflowInstallationSchema9Schema = z
  .string()
  .min(1)
  .max(255);

export const bWorkflowsManageWorkflowInstallationSchema8Schema = z
  .array(bWorkflowsManageWorkflowInstallationSchema9Schema)
  .min(1)
  .max(2000);

export const bWorkflowsManageWorkflowInstallationSchema11Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bWorkflowsManageWorkflowInstallationSchema10Schema =
  z.strictObject({
    startDate: bWorkflowsManageWorkflowInstallationSchema11Schema,
    endDate: bWorkflowsManageWorkflowInstallationSchema11Schema,
  });

export const bWorkflowsManageWorkflowInstallationSchema12Schema = z
  .array(bWorkflowsManageWorkflowInstallationSchema9Schema)
  .max(2000);

export const bWorkflowsManageWorkflowInstallationSchema13Schema =
  z.literal("upload");

export const bWorkflowsManageWorkflowInstallationSchema14Schema = z.enum([
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
  "item_sales",
  "coupon_redemptions",
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
  "coupon_redemptions_partial",
]);

export const bWorkflowsManageWorkflowInstallationSchema15Schema =
  bWorkflowsManageWorkflowInstallationSchema9Schema;

export const bWorkflowsManageWorkflowInstallationSchema16Schema =
  bWorkflowsManageWorkflowInstallationSchema11Schema;

export const bWorkflowsManageWorkflowInstallationSchema17Schema =
  bWorkflowsManageWorkflowInstallationSchema0Schema;

export const bWorkflowsManageWorkflowInstallationSchema18Schema =
  z.literal("settled_only");

export const bWorkflowsManageWorkflowInstallationSchema20Schema = z.enum([
  "meituan_erp",
  "meituan_reviews",
]);

export const bWorkflowsManageWorkflowInstallationSchema21Schema = z.enum([
  "erp",
  "meituan",
  "dianping",
]);

export const bWorkflowsManageWorkflowInstallationSchema22Schema =
  bWorkflowsManageWorkflowInstallationSchema9Schema;

export const bWorkflowsManageWorkflowInstallationSchema23Schema =
  z.strictObject({
    product: bWorkflowsManageWorkflowInstallationSchema20Schema,
    channel: bWorkflowsManageWorkflowInstallationSchema21Schema,
    accountRef: bWorkflowsManageWorkflowInstallationSchema9Schema,
    sourceStoreId:
      bWorkflowsManageWorkflowInstallationSchema22Schema.optional(),
    sourceStoreName: bWorkflowsManageWorkflowInstallationSchema9Schema,
  });

export const bWorkflowsManageWorkflowInstallationSchema19Schema =
  bWorkflowsManageWorkflowInstallationSchema23Schema;

export const bWorkflowsManageWorkflowInstallationSchema24Schema =
  z.literal("email");

export const bWorkflowsManageWorkflowInstallationSchema25Schema = z.enum([
  "review_drafts",
  "weekly_report",
  "exception",
]);

export const bWorkflowsManageWorkflowInstallationSchema27Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const bWorkflowsManageWorkflowInstallationSchema28Schema = z
  .array(bWorkflowsManageWorkflowInstallationSchema27Schema)
  .max(20);

export const bWorkflowsManageWorkflowInstallationSchema26Schema =
  bWorkflowsManageWorkflowInstallationSchema28Schema;

export const bWorkflowsManageWorkflowInstallationSchema29Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const bWorkflowsManageWorkflowInstallationSchema31Schema =
  z.strictObject({
    source: bWorkflowsManageWorkflowInstallationSchema19Schema,
    feedbackId: bWorkflowsManageWorkflowInstallationSchema9Schema,
    recipient: z
      .string()
      .max(254)
      .regex(
        new RegExp(
          "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
        ),
      ),
  });

export const bWorkflowsManageWorkflowInstallationSchema30Schema = z
  .array(bWorkflowsManageWorkflowInstallationSchema31Schema)
  .max(100);

export const bWorkflowsManageWorkflowInstallationSchema32Schema = z
  .string()
  .regex(new RegExp("^[A-Za-z0-9._:@-]{1,128}$"));

export const bWorkflowsManageWorkflowInstallationSchema34Schema = z.enum([
  "single",
  "group",
]);

export const bWorkflowsManageWorkflowInstallationSchema33Schema =
  z.strictObject({
    chatId: bWorkflowsManageWorkflowInstallationSchema32Schema,
    chatType: bWorkflowsManageWorkflowInstallationSchema34Schema,
  });

export const bWorkflowsManageWorkflowInstallationSchema7Schema = z.union([
  z.strictObject({
    storeNames: bWorkflowsManageWorkflowInstallationSchema8Schema,
    window: bWorkflowsManageWorkflowInstallationSchema10Schema,
    kind: z.literal("attendance"),
    companyRef: z.string().min(1).max(128),
    sourceHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
  }),
  z.strictObject({
    storeNames: bWorkflowsManageWorkflowInstallationSchema12Schema,
    window: bWorkflowsManageWorkflowInstallationSchema10Schema,
    kind: bWorkflowsManageWorkflowInstallationSchema13Schema,
    dataset: bWorkflowsManageWorkflowInstallationSchema14Schema,
    accountRef: bWorkflowsManageWorkflowInstallationSchema15Schema.optional(),
    weekStart: bWorkflowsManageWorkflowInstallationSchema16Schema.optional(),
    refreshId: bWorkflowsManageWorkflowInstallationSchema17Schema.optional(),
    orderScope: bWorkflowsManageWorkflowInstallationSchema18Schema.optional(),
    sourceHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
    metadataHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
  }),
  z.strictObject({
    storeNames: bWorkflowsManageWorkflowInstallationSchema8Schema,
    window: bWorkflowsManageWorkflowInstallationSchema10Schema,
    kind: z.literal("download"),
    dataset: z.enum([
      "business",
      "dishes",
      "in_store_orders",
      "takeaway_orders",
    ]),
    manifestHash: bWorkflowsManageWorkflowInstallationSchema5Schema.optional(),
  }),
  z.strictObject({
    storeNames: bWorkflowsManageWorkflowInstallationSchema8Schema,
    window: bWorkflowsManageWorkflowInstallationSchema10Schema,
    kind: z.literal("review_sync"),
    source: bWorkflowsManageWorkflowInstallationSchema19Schema,
    observedFactsHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
  }),
  z.strictObject({
    kind: z.literal("review_publish"),
    storeName: bWorkflowsManageWorkflowInstallationSchema9Schema,
    source: bWorkflowsManageWorkflowInstallationSchema19Schema,
    feedbackId: bWorkflowsManageWorkflowInstallationSchema9Schema,
    purpose: z.literal("customer_reply"),
  }),
  z.strictObject({
    storeNames: bWorkflowsManageWorkflowInstallationSchema8Schema,
    window: bWorkflowsManageWorkflowInstallationSchema10Schema,
    kind: bWorkflowsManageWorkflowInstallationSchema24Schema,
    purpose: bWorkflowsManageWorkflowInstallationSchema25Schema,
    recipients: bWorkflowsManageWorkflowInstallationSchema26Schema,
    sender: bWorkflowsManageWorkflowInstallationSchema29Schema,
    deliveryVersion: bWorkflowsManageWorkflowInstallationSchema1Schema,
    reviewIdentities:
      bWorkflowsManageWorkflowInstallationSchema30Schema.optional(),
  }),
  z.strictObject({
    storeNames: bWorkflowsManageWorkflowInstallationSchema8Schema,
    window: bWorkflowsManageWorkflowInstallationSchema10Schema,
    kind: z.literal("wecom"),
    botId: bWorkflowsManageWorkflowInstallationSchema32Schema,
    target: bWorkflowsManageWorkflowInstallationSchema33Schema,
    part: z.enum(["message", "attachment"]),
    deliveryVersion: bWorkflowsManageWorkflowInstallationSchema1Schema,
  }),
]);

export const bWorkflowsManageWorkflowInstallationSchema35Schema =
  bWorkflowsManageWorkflowInstallationSchema5Schema;

export const bWorkflowsManageWorkflowInstallationSchema36Schema =
  bWorkflowsManageWorkflowInstallationSchema0Schema;

export const bWorkflowsManageWorkflowInstallationSchema6Schema = z.strictObject(
  {
    actionId: bWorkflowsManageWorkflowInstallationSchema0Schema,
    identity: bWorkflowsManageWorkflowInstallationSchema7Schema,
    artifactHash: bWorkflowsManageWorkflowInstallationSchema35Schema.optional(),
    correlationMarker:
      bWorkflowsManageWorkflowInstallationSchema36Schema.optional(),
  },
);

export const bWorkflowsManageWorkflowInstallationSchema38Schema = z.enum([
  "confirmed",
  "failed",
  "unknown",
]);

export const bWorkflowsManageWorkflowInstallationSchema39Schema = z.enum([
  "service_status",
  "launcher_transfer",
  "provider_readback",
  "wecom_send_ack",
  "smedc_readback",
  "manual_resolution",
  "request_rejected",
  "transport_unknown",
]);

export const bWorkflowsManageWorkflowInstallationSchema40Schema =
  bWorkflowsManageWorkflowInstallationSchema9Schema;

export const bWorkflowsManageWorkflowInstallationSchema42Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bWorkflowsManageWorkflowInstallationSchema43Schema = z
  .number()
  .int()
  .min(0)
  .max(9007199254740991);

export const bWorkflowsManageWorkflowInstallationSchema45Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bWorkflowsManageWorkflowInstallationSchema44Schema =
  z.strictObject({
    storeId: bWorkflowsManageWorkflowInstallationSchema42Schema,
    day: bWorkflowsManageWorkflowInstallationSchema45Schema,
    version: bWorkflowsManageWorkflowInstallationSchema43Schema,
    changed: z.boolean(),
    rows: bWorkflowsManageWorkflowInstallationSchema43Schema,
  });

export const bWorkflowsManageWorkflowInstallationSchema41Schema =
  z.strictObject({
    action: z.literal("import_external_attendance"),
    receiptId: bWorkflowsManageWorkflowInstallationSchema42Schema,
    created: bWorkflowsManageWorkflowInstallationSchema43Schema,
    linked: bWorkflowsManageWorkflowInstallationSchema43Schema,
    pending: bWorkflowsManageWorkflowInstallationSchema43Schema,
    days: z
      .array(bWorkflowsManageWorkflowInstallationSchema44Schema)
      .min(1)
      .max(1000),
  });

export const bWorkflowsManageWorkflowInstallationSchema46Schema =
  bWorkflowsManageWorkflowInstallationSchema9Schema;

export const bWorkflowsManageWorkflowInstallationSchema47Schema =
  bWorkflowsManageWorkflowInstallationSchema5Schema;

export const bWorkflowsManageWorkflowInstallationSchema48Schema = z
  .string()
  .max(2000);

export const bWorkflowsManageWorkflowInstallationSchema49Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const bWorkflowsManageWorkflowInstallationSchema50Schema =
  z.strictObject({
    identityHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
    manifestHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
    resultHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
    launcherVersion: z.string().regex(new RegExp("^\\d+\\.\\d+\\.\\d+$")),
    verifiedAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
    partitionCount: z.number().int().min(0).max(100000),
    fileCount: z.number().int().min(0).max(100000),
    totalByteSize: z.string().regex(new RegExp("^\\d{1,20}$")),
    totalRowCount: z.string().regex(new RegExp("^\\d{1,20}$")),
    requestId: bWorkflowsManageWorkflowInstallationSchema0Schema.optional(),
  });

export const bWorkflowsManageWorkflowInstallationSchema51Schema =
  z.strictObject({
    identityHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
    observedFactsHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
    resultHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
    recordIds: z
      .array(bWorkflowsManageWorkflowInstallationSchema0Schema)
      .min(1)
      .max(1000),
    observedAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
    outcome: z.literal("matched"),
    reviewCount: z.number().int().max(1000).gt(0),
    matchedCount: z.number().int().max(1000).gt(0),
  });

export const bWorkflowsManageWorkflowInstallationSchema52Schema =
  z.strictObject({
    identityHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
    artifactHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
    correlationMarker: bWorkflowsManageWorkflowInstallationSchema0Schema,
    acceptedAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
  });

export const bWorkflowsManageWorkflowInstallationSchema53Schema =
  z.strictObject({
    identityHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
    artifactHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
    correlationMarker: bWorkflowsManageWorkflowInstallationSchema0Schema,
    providerReceiptId: bWorkflowsManageWorkflowInstallationSchema9Schema,
    observedAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
    outcome: z.enum(["published", "sent", "not_executed"]),
  });

export const bWorkflowsManageWorkflowInstallationSchema37Schema =
  z.strictObject({
    actionId: bWorkflowsManageWorkflowInstallationSchema0Schema,
    state: bWorkflowsManageWorkflowInstallationSchema38Schema,
    evidence: bWorkflowsManageWorkflowInstallationSchema39Schema,
    receiptId: bWorkflowsManageWorkflowInstallationSchema40Schema.optional(),
    attendance: bWorkflowsManageWorkflowInstallationSchema41Schema.optional(),
    jobId: bWorkflowsManageWorkflowInstallationSchema46Schema.optional(),
    resultHash: bWorkflowsManageWorkflowInstallationSchema47Schema.optional(),
    reason: bWorkflowsManageWorkflowInstallationSchema48Schema.optional(),
    verifiedAt: bWorkflowsManageWorkflowInstallationSchema49Schema,
    launcherTransfer:
      bWorkflowsManageWorkflowInstallationSchema50Schema.optional(),
    smedcReadback:
      bWorkflowsManageWorkflowInstallationSchema51Schema.optional(),
    wecomSendAck: bWorkflowsManageWorkflowInstallationSchema52Schema.optional(),
    providerReadback:
      bWorkflowsManageWorkflowInstallationSchema53Schema.optional(),
  });

export const bWorkflowsManageWorkflowInstallationSchema4Schema = z.strictObject(
  {
    legacyKeyHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
    intent: bWorkflowsManageWorkflowInstallationSchema6Schema,
    receipt: bWorkflowsManageWorkflowInstallationSchema37Schema,
  },
);

export const bWorkflowsManageWorkflowInstallationSchema3Schema = z
  .array(bWorkflowsManageWorkflowInstallationSchema4Schema)
  .max(100);

export const bWorkflowsManageWorkflowInstallationSchema56Schema = z.enum([
  "source_conflict",
  "missing_receipt",
  "unknown_action",
  "missing_local_evidence",
]);

export const bWorkflowsManageWorkflowInstallationSchema57Schema =
  bWorkflowsManageWorkflowInstallationSchema5Schema;

export const bWorkflowsManageWorkflowInstallationSchema58Schema =
  bWorkflowsManageWorkflowInstallationSchema6Schema;

export const bWorkflowsManageWorkflowInstallationSchema59Schema =
  bWorkflowsManageWorkflowInstallationSchema37Schema;

export const bWorkflowsManageWorkflowInstallationSchema55Schema =
  z.strictObject({
    code: bWorkflowsManageWorkflowInstallationSchema56Schema,
    sourceRef: bWorkflowsManageWorkflowInstallationSchema0Schema,
    evidenceHash: bWorkflowsManageWorkflowInstallationSchema57Schema.optional(),
    intent: bWorkflowsManageWorkflowInstallationSchema58Schema.optional(),
    receipt: bWorkflowsManageWorkflowInstallationSchema59Schema.optional(),
  });

export const bWorkflowsManageWorkflowInstallationSchema54Schema = z
  .array(bWorkflowsManageWorkflowInstallationSchema55Schema)
  .max(100);

export const bWorkflowsManageWorkflowInstallationSchema62Schema = z.enum([
  "business",
  "evidence",
]);

export const bWorkflowsManageWorkflowInstallationSchema63Schema = z.enum([
  "open",
  "waived",
  "resolved",
]);

export const bWorkflowsManageWorkflowInstallationSchema64Schema = z.enum([
  "preparing",
  "collecting",
  "validating",
  "processing",
  "delivering",
  "verifying",
  "cleaning",
  "finished",
]);

export const bWorkflowsManageWorkflowInstallationSchema65Schema = z.union([
  z.strictObject({
    kind: z.literal("dataset"),
    dataset: z.enum([
      "business",
      "dishes",
      "in_store_orders",
      "takeaway_orders",
      "combo_sales",
      "delivery_ledger",
      "item_sales",
      "coupon_redemptions",
      "store_dish_catalog",
      "store_cost_cards",
      "dish_catalog",
      "cost_cards",
    ]),
    storeNames: bWorkflowsManageWorkflowInstallationSchema8Schema,
    window: bWorkflowsManageWorkflowInstallationSchema10Schema,
  }),
  z.strictObject({
    kind: z.literal("reviews"),
    source: bWorkflowsManageWorkflowInstallationSchema19Schema,
    storeName: bWorkflowsManageWorkflowInstallationSchema9Schema,
    window: bWorkflowsManageWorkflowInstallationSchema10Schema,
    feedbackId: bWorkflowsManageWorkflowInstallationSchema9Schema.optional(),
  }),
  z.strictObject({
    kind: z.literal("report"),
    storeNames: bWorkflowsManageWorkflowInstallationSchema8Schema,
    window: bWorkflowsManageWorkflowInstallationSchema10Schema,
  }),
  z.strictObject({
    kind: z.literal("unknown_scope"),
    reason: z.enum([
      "scope_not_preserved",
      "missing_local_evidence",
      "ambiguous_source_identity",
    ]),
  }),
]);

export const bWorkflowsManageWorkflowInstallationSchema66Schema =
  bWorkflowsManageWorkflowInstallationSchema0Schema;

export const bWorkflowsManageWorkflowInstallationSchema67Schema =
  bWorkflowsManageWorkflowInstallationSchema5Schema;

export const bWorkflowsManageWorkflowInstallationSchema68Schema = z
  .string()
  .min(1)
  .max(2000);

export const bWorkflowsManageWorkflowInstallationSchema61Schema =
  z.strictObject({
    itemId: bWorkflowsManageWorkflowInstallationSchema0Schema,
    kind: bWorkflowsManageWorkflowInstallationSchema62Schema,
    disposition: bWorkflowsManageWorkflowInstallationSchema63Schema,
    stage: bWorkflowsManageWorkflowInstallationSchema64Schema,
    scope: bWorkflowsManageWorkflowInstallationSchema65Schema,
    evidenceRef: bWorkflowsManageWorkflowInstallationSchema66Schema.optional(),
    evidenceHash: bWorkflowsManageWorkflowInstallationSchema67Schema.optional(),
    resolutionReason:
      bWorkflowsManageWorkflowInstallationSchema68Schema.optional(),
  });

export const bWorkflowsManageWorkflowInstallationSchema60Schema = z
  .array(bWorkflowsManageWorkflowInstallationSchema61Schema)
  .max(100);

export const bWorkflowsManageWorkflowInstallationSchema2Schema = z.strictObject(
  {
    workflowId: bWorkflowsManageWorkflowInstallationSchema0Schema,
    completedActions: bWorkflowsManageWorkflowInstallationSchema3Schema,
    unresolved: bWorkflowsManageWorkflowInstallationSchema54Schema,
    recoveryItems:
      bWorkflowsManageWorkflowInstallationSchema60Schema.optional(),
  },
);

export const bWorkflowsManageWorkflowInstallationSchema70Schema = z.enum([
  "codex",
  "workbuddy",
]);

export const bWorkflowsManageWorkflowInstallationSchema71Schema = z.enum([
  "macos",
  "windows",
]);

export const bWorkflowsManageWorkflowInstallationSchema72Schema = z
  .string()
  .min(1)
  .max(255);

export const bWorkflowsManageWorkflowInstallationSchema73Schema =
  z.literal("Asia/Shanghai");

export const bWorkflowsManageWorkflowInstallationSchema74Schema =
  bWorkflowsManageWorkflowInstallationSchema9Schema;

export const bWorkflowsManageWorkflowInstallationSchema75Schema = z.enum([
  "minimal",
  "low",
  "medium",
  "high",
  "xhigh",
  "max",
  "ultra",
]);

export const bWorkflowsManageWorkflowInstallationSchema76Schema = z.enum([
  "paused",
  "enabled",
]);

export const bWorkflowsManageWorkflowInstallationSchema77Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const bWorkflowsManageWorkflowInstallationSchema69Schema =
  z.strictObject({
    host: bWorkflowsManageWorkflowInstallationSchema70Schema,
    platform: bWorkflowsManageWorkflowInstallationSchema71Schema,
    taskId: bWorkflowsManageWorkflowInstallationSchema0Schema,
    projectRef: bWorkflowsManageWorkflowInstallationSchema0Schema,
    cron: bWorkflowsManageWorkflowInstallationSchema72Schema,
    timezone: bWorkflowsManageWorkflowInstallationSchema73Schema,
    model: bWorkflowsManageWorkflowInstallationSchema74Schema.optional(),
    reasoningEffort:
      bWorkflowsManageWorkflowInstallationSchema75Schema.optional(),
    state: bWorkflowsManageWorkflowInstallationSchema76Schema,
    verifiedAt: bWorkflowsManageWorkflowInstallationSchema77Schema,
  });

export const bWorkflowsManageWorkflowInstallationSchema78Schema =
  z.strictObject({
    capability: z.enum([
      "configuration",
      "permissions",
      "meituan_erp",
      "lecai",
      "meituan_reviews",
      "download",
      "workspace",
      "dependencies",
      "email_identity",
      "sent_mail_lookup",
      "wecom_cli",
      "wecom_identity",
      "wecom_targets",
      "host_schedule",
      "host_timezone",
      "host_model",
      "assignment",
      "file_format",
    ]),
    status: z.enum([
      "ready",
      "needs_configuration",
      "needs_login",
      "permission_denied",
      "unsupported",
      "unavailable",
    ]),
    nextStep: z.string().max(2000),
    checkedAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
    sampleStatus: z.enum(["verified", "no_sample", "not_checked"]).optional(),
  });

export const bWorkflowsManageWorkflowInstallationSchema79Schema = z
  .string()
  .min(1)
  .max(255);

export const bWorkflowsManageWorkflowInstallationSchema80Schema = z
  .string()
  .min(1)
  .max(128);

export const bWorkflowsManageWorkflowInstallationSchema81Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const bWorkflowsManageWorkflowInstallationSchema84Schema = z
  .string()
  .min(1)
  .max(1024);

export const bWorkflowsManageWorkflowInstallationSchema83Schema =
  z.strictObject({
    code: z.string().min(1).max(128),
    path: bWorkflowsManageWorkflowInstallationSchema84Schema,
    departments: z
      .array(bWorkflowsManageWorkflowInstallationSchema84Schema)
      .max(1000),
  });

export const bWorkflowsManageWorkflowInstallationSchema82Schema = z
  .array(bWorkflowsManageWorkflowInstallationSchema83Schema)
  .min(1)
  .max(1000);

export const bWorkflowsManageWorkflowInstallationSchema85Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const bWorkflowsManageWorkflowInstallationSchema88Schema =
  bWorkflowsManageWorkflowInstallationSchema9Schema;

export const bWorkflowsManageWorkflowInstallationSchema89Schema =
  z.strictObject({
    chatId: bWorkflowsManageWorkflowInstallationSchema32Schema,
    chatType: bWorkflowsManageWorkflowInstallationSchema34Schema,
    displayName: bWorkflowsManageWorkflowInstallationSchema88Schema,
  });

export const bWorkflowsManageWorkflowInstallationSchema87Schema =
  z.strictObject({
    botId: bWorkflowsManageWorkflowInstallationSchema32Schema,
    displayName: bWorkflowsManageWorkflowInstallationSchema88Schema,
    targets: z
      .array(bWorkflowsManageWorkflowInstallationSchema89Schema)
      .max(200),
  });

export const bWorkflowsManageWorkflowInstallationSchema86Schema = z
  .array(bWorkflowsManageWorkflowInstallationSchema87Schema)
  .max(10);

export const bWorkflowsManageWorkflowInstallationSchema91Schema = z.literal(1);

export const bWorkflowsManageWorkflowInstallationSchema92Schema =
  z.literal("Asia/Shanghai");

export const bWorkflowsManageWorkflowInstallationSchema94Schema =
  z.strictObject({
    product: z.enum(["meituan_erp", "meituan_reviews"]),
    accountRef: bWorkflowsManageWorkflowInstallationSchema9Schema,
    displayName: bWorkflowsManageWorkflowInstallationSchema9Schema,
    sourceEnterpriseName: bWorkflowsManageWorkflowInstallationSchema9Schema,
    sourceGroupName:
      bWorkflowsManageWorkflowInstallationSchema9Schema.optional(),
  });

export const bWorkflowsManageWorkflowInstallationSchema93Schema = z
  .array(bWorkflowsManageWorkflowInstallationSchema94Schema)
  .max(100);

export const bWorkflowsManageWorkflowInstallationSchema96Schema =
  z.strictObject({
    source: bWorkflowsManageWorkflowInstallationSchema23Schema,
    storeName: bWorkflowsManageWorkflowInstallationSchema9Schema,
  });

export const bWorkflowsManageWorkflowInstallationSchema95Schema = z
  .array(bWorkflowsManageWorkflowInstallationSchema96Schema)
  .max(2000);

export const bWorkflowsManageWorkflowInstallationSchema98Schema =
  z.strictObject({
    source: bWorkflowsManageWorkflowInstallationSchema23Schema,
    reason: z.string().min(1).max(2000),
  });

export const bWorkflowsManageWorkflowInstallationSchema97Schema = z
  .array(bWorkflowsManageWorkflowInstallationSchema98Schema)
  .max(2000);

export const bWorkflowsManageWorkflowInstallationSchema90Schema =
  z.strictObject({
    schemaVersion: bWorkflowsManageWorkflowInstallationSchema91Schema,
    timezone: bWorkflowsManageWorkflowInstallationSchema92Schema,
    sourceAccounts: bWorkflowsManageWorkflowInstallationSchema93Schema,
    storeMappings: bWorkflowsManageWorkflowInstallationSchema95Schema,
    exclusions: bWorkflowsManageWorkflowInstallationSchema97Schema,
  });

export const bWorkflowsManageWorkflowInstallationSchema102Schema = z.literal(1);

export const bWorkflowsManageWorkflowInstallationSchema103Schema =
  z.literal("action_required");

export const bWorkflowsManageWorkflowInstallationSchema104Schema = z
  .string()
  .min(1)
  .max(128);

export const bWorkflowsManageWorkflowInstallationSchema105Schema = z
  .string()
  .min(1)
  .max(128);

export const bWorkflowsManageWorkflowInstallationSchema106Schema =
  bWorkflowsManageWorkflowInstallationSchema79Schema;

export const bWorkflowsManageWorkflowInstallationSchema109Schema = z
  .string()
  .min(1)
  .max(128);

export const bWorkflowsManageWorkflowInstallationSchema108Schema =
  z.strictObject({
    storeId: bWorkflowsManageWorkflowInstallationSchema42Schema,
    storeName: z.string().min(1).max(255),
    paths: z
      .array(bWorkflowsManageWorkflowInstallationSchema84Schema)
      .min(1)
      .max(100),
    orgCodes: z
      .array(bWorkflowsManageWorkflowInstallationSchema109Schema)
      .min(1)
      .max(100)
      .optional(),
    fromDay: bWorkflowsManageWorkflowInstallationSchema45Schema,
    untilDay: bWorkflowsManageWorkflowInstallationSchema45Schema.optional(),
  });

export const bWorkflowsManageWorkflowInstallationSchema107Schema = z
  .array(bWorkflowsManageWorkflowInstallationSchema108Schema)
  .max(1000);

export const bWorkflowsManageWorkflowInstallationSchema111Schema =
  z.strictObject({
    path: bWorkflowsManageWorkflowInstallationSchema84Schema,
    departmentId: bWorkflowsManageWorkflowInstallationSchema42Schema,
  });

export const bWorkflowsManageWorkflowInstallationSchema110Schema = z
  .array(bWorkflowsManageWorkflowInstallationSchema111Schema)
  .max(2000);

export const bWorkflowsManageWorkflowInstallationSchema112Schema = z.boolean();

export const bWorkflowsManageWorkflowInstallationSchema113Schema =
  bWorkflowsManageWorkflowInstallationSchema0Schema;

export const bWorkflowsManageWorkflowInstallationSchema114Schema = z
  .array(bWorkflowsManageWorkflowInstallationSchema33Schema)
  .max(20);

export const bWorkflowsManageWorkflowInstallationSchema115Schema = z.enum([
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
  "item_sales",
  "coupon_redemptions",
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
]);

export const bWorkflowsManageWorkflowInstallationSchema101Schema =
  z.strictObject({
    schemaVersion: bWorkflowsManageWorkflowInstallationSchema102Schema,
    storeNames: bWorkflowsManageWorkflowInstallationSchema8Schema,
    notificationPolicy: bWorkflowsManageWorkflowInstallationSchema103Schema,
    type: z.literal("meituan-daily-ingestion"),
    lecai: z
      .strictObject({
        companyRef: bWorkflowsManageWorkflowInstallationSchema104Schema,
        accountRef:
          bWorkflowsManageWorkflowInstallationSchema105Schema.optional(),
        companyName:
          bWorkflowsManageWorkflowInstallationSchema106Schema.optional(),
        stores: bWorkflowsManageWorkflowInstallationSchema107Schema,
        departments: bWorkflowsManageWorkflowInstallationSchema110Schema,
      })
      .optional(),
    wecomNotification: z
      .strictObject({
        enabled: bWorkflowsManageWorkflowInstallationSchema112Schema,
        botId: bWorkflowsManageWorkflowInstallationSchema113Schema.optional(),
        targets: bWorkflowsManageWorkflowInstallationSchema114Schema,
      })
      .optional(),
    menuVersion: z.literal(1).optional(),
    hqAccountRef: bWorkflowsManageWorkflowInstallationSchema9Schema.optional(),
    datasets: z
      .array(bWorkflowsManageWorkflowInstallationSchema115Schema)
      .min(1)
      .max(12),
    orderScope: z.literal("settled_only"),
    cleanupPolicy: z.literal("confirmed_files_only"),
  });

export const bWorkflowsManageWorkflowInstallationSchema117Schema =
  z.strictObject({
    source: bWorkflowsManageWorkflowInstallationSchema19Schema,
    feedbackId: bWorkflowsManageWorkflowInstallationSchema9Schema,
    reason: z.string().min(1).max(2000),
    purpose: z.literal("exclude_source_record"),
  });

export const bWorkflowsManageWorkflowInstallationSchema118Schema = z.enum([
  "meituan",
  "dianping",
]);

export const bWorkflowsManageWorkflowInstallationSchema120Schema = z.boolean();

export const bWorkflowsManageWorkflowInstallationSchema121Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const bWorkflowsManageWorkflowInstallationSchema119Schema =
  z.strictObject({
    enabled: bWorkflowsManageWorkflowInstallationSchema120Schema,
    recipients: bWorkflowsManageWorkflowInstallationSchema28Schema,
    allowedSender:
      bWorkflowsManageWorkflowInstallationSchema121Schema.optional(),
  });

export const bWorkflowsManageWorkflowInstallationSchema122Schema = z.boolean();

export const bWorkflowsManageWorkflowInstallationSchema124Schema =
  z.strictObject({
    storeNames: bWorkflowsManageWorkflowInstallationSchema8Schema,
    botId: bWorkflowsManageWorkflowInstallationSchema0Schema,
    targets: bWorkflowsManageWorkflowInstallationSchema114Schema,
  });

export const bWorkflowsManageWorkflowInstallationSchema123Schema = z
  .array(bWorkflowsManageWorkflowInstallationSchema124Schema)
  .max(100);

export const bWorkflowsManageWorkflowInstallationSchema116Schema =
  z.strictObject({
    schemaVersion: bWorkflowsManageWorkflowInstallationSchema102Schema,
    storeNames: bWorkflowsManageWorkflowInstallationSchema8Schema,
    notificationPolicy: bWorkflowsManageWorkflowInstallationSchema103Schema,
    type: z.literal("meituan-review-operations"),
    executionPolicy: z.strictObject({
      id: z.literal("verified-review-operations"),
      version: z.literal(1),
    }),
    ignoredReviewIdentities: z
      .array(bWorkflowsManageWorkflowInstallationSchema117Schema)
      .max(2000),
    channels: z
      .array(bWorkflowsManageWorkflowInstallationSchema118Schema)
      .min(1)
      .max(2),
    publication: z.strictObject({
      enabled: z.boolean(),
      storeNames: z
        .array(bWorkflowsManageWorkflowInstallationSchema9Schema)
        .max(2000),
    }),
    brandFacts: z.string().max(20000),
    tone: z.string().max(2000),
    draftNotification: bWorkflowsManageWorkflowInstallationSchema119Schema,
    wecomNotification: z
      .strictObject({
        enabled: bWorkflowsManageWorkflowInstallationSchema122Schema,
        rules: bWorkflowsManageWorkflowInstallationSchema123Schema,
      })
      .optional(),
    cleanupPolicy: z.literal("complete_run_only"),
  });

export const bWorkflowsManageWorkflowInstallationSchema126Schema =
  z.strictObject({
    name: bWorkflowsManageWorkflowInstallationSchema9Schema,
    storeNames: bWorkflowsManageWorkflowInstallationSchema8Schema,
  });

export const bWorkflowsManageWorkflowInstallationSchema127Schema = z.boolean();

export const bWorkflowsManageWorkflowInstallationSchema128Schema =
  bWorkflowsManageWorkflowInstallationSchema32Schema;

export const bWorkflowsManageWorkflowInstallationSchema129Schema = z.enum([
  "host",
  "server",
]);

export const bWorkflowsManageWorkflowInstallationSchema130Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bWorkflowsManageWorkflowInstallationSchema125Schema =
  z.strictObject({
    schemaVersion: bWorkflowsManageWorkflowInstallationSchema102Schema,
    storeNames: bWorkflowsManageWorkflowInstallationSchema8Schema,
    notificationPolicy: bWorkflowsManageWorkflowInstallationSchema103Schema,
    type: z.literal("weekly-business-report"),
    groups: z
      .array(bWorkflowsManageWorkflowInstallationSchema126Schema)
      .max(100),
    delivery: bWorkflowsManageWorkflowInstallationSchema119Schema,
    wecomDelivery: z
      .strictObject({
        enabled: bWorkflowsManageWorkflowInstallationSchema127Schema,
        botId: bWorkflowsManageWorkflowInstallationSchema128Schema.optional(),
        mode: bWorkflowsManageWorkflowInstallationSchema129Schema.optional(),
        effectiveFrom:
          bWorkflowsManageWorkflowInstallationSchema130Schema.optional(),
        targets: bWorkflowsManageWorkflowInstallationSchema114Schema,
      })
      .optional(),
    cleanupPolicy: z.literal("retain_final_report"),
  });

export const bWorkflowsManageWorkflowInstallationSchema100Schema =
  z.strictObject({
    workflowId: bWorkflowsManageWorkflowInstallationSchema0Schema,
    configuration: z.union([
      bWorkflowsManageWorkflowInstallationSchema101Schema,
      bWorkflowsManageWorkflowInstallationSchema116Schema,
      bWorkflowsManageWorkflowInstallationSchema125Schema,
    ]),
    hostSnapshot: bWorkflowsManageWorkflowInstallationSchema69Schema,
    completedActions: bWorkflowsManageWorkflowInstallationSchema3Schema,
    recoveryItems:
      bWorkflowsManageWorkflowInstallationSchema60Schema.optional(),
    unresolved: bWorkflowsManageWorkflowInstallationSchema54Schema,
  });

export const bWorkflowsManageWorkflowInstallationSchema99Schema = z
  .array(bWorkflowsManageWorkflowInstallationSchema100Schema)
  .min(1)
  .max(3);

export const rWorkflowsManageWorkflowInstallationSchema0Schema = z.string();

export const rWorkflowsManageWorkflowInstallationSchema1Schema = z.string();

export const rWorkflowsManageWorkflowInstallationSchema2Schema = z.string();

export const rWorkflowsManageWorkflowInstallationSchema3Schema = z.string();

export const rWorkflowsManageWorkflowInstallationSchema4Schema = z
  .string()
  .regex(new RegExp("^[a-f0-9]{64}$"));

export const rWorkflowsManageWorkflowInstallationSchema5Schema = z
  .number()
  .int()
  .min(-9007199254740991)
  .max(9007199254740991);

export const rWorkflowsManageWorkflowInstallationSchema6Schema = z
  .number()
  .int()
  .min(-9007199254740991)
  .max(9007199254740991);

export const rWorkflowsManageWorkflowInstallationSchema7Schema = z.enum([
  "preview",
  "validated",
  "imported",
  "host_switched",
  "verified",
]);

export const rWorkflowsManageWorkflowInstallationSchema9Schema = z
  .number()
  .int()
  .min(0)
  .max(4294967295);

export const rWorkflowsManageWorkflowInstallationSchema11Schema = z.literal(1);

export const rWorkflowsManageWorkflowInstallationSchema12Schema =
  z.literal("Asia/Shanghai");

export const rWorkflowsManageWorkflowInstallationSchema15Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsManageWorkflowInstallationSchema14Schema =
  z.strictObject({
    product: z.enum(["meituan_erp", "meituan_reviews"]),
    accountRef: rWorkflowsManageWorkflowInstallationSchema15Schema,
    displayName: rWorkflowsManageWorkflowInstallationSchema15Schema,
    sourceEnterpriseName: rWorkflowsManageWorkflowInstallationSchema15Schema,
    sourceGroupName:
      rWorkflowsManageWorkflowInstallationSchema15Schema.optional(),
  });

export const rWorkflowsManageWorkflowInstallationSchema13Schema = z
  .array(rWorkflowsManageWorkflowInstallationSchema14Schema)
  .max(100);

export const rWorkflowsManageWorkflowInstallationSchema19Schema = z.enum([
  "meituan_erp",
  "meituan_reviews",
]);

export const rWorkflowsManageWorkflowInstallationSchema20Schema = z.enum([
  "erp",
  "meituan",
  "dianping",
]);

export const rWorkflowsManageWorkflowInstallationSchema21Schema =
  rWorkflowsManageWorkflowInstallationSchema15Schema;

export const rWorkflowsManageWorkflowInstallationSchema18Schema =
  z.strictObject({
    product: rWorkflowsManageWorkflowInstallationSchema19Schema,
    channel: rWorkflowsManageWorkflowInstallationSchema20Schema,
    accountRef: rWorkflowsManageWorkflowInstallationSchema15Schema,
    sourceStoreId:
      rWorkflowsManageWorkflowInstallationSchema21Schema.optional(),
    sourceStoreName: rWorkflowsManageWorkflowInstallationSchema15Schema,
  });

export const rWorkflowsManageWorkflowInstallationSchema17Schema =
  z.strictObject({
    source: rWorkflowsManageWorkflowInstallationSchema18Schema,
    storeName: rWorkflowsManageWorkflowInstallationSchema15Schema,
  });

export const rWorkflowsManageWorkflowInstallationSchema16Schema = z
  .array(rWorkflowsManageWorkflowInstallationSchema17Schema)
  .max(2000);

export const rWorkflowsManageWorkflowInstallationSchema23Schema =
  z.strictObject({
    source: rWorkflowsManageWorkflowInstallationSchema18Schema,
    reason: z.string().min(1).max(2000),
  });

export const rWorkflowsManageWorkflowInstallationSchema22Schema = z
  .array(rWorkflowsManageWorkflowInstallationSchema23Schema)
  .max(2000);

export const rWorkflowsManageWorkflowInstallationSchema10Schema =
  z.strictObject({
    schemaVersion: rWorkflowsManageWorkflowInstallationSchema11Schema,
    timezone: rWorkflowsManageWorkflowInstallationSchema12Schema,
    sourceAccounts: rWorkflowsManageWorkflowInstallationSchema13Schema,
    storeMappings: rWorkflowsManageWorkflowInstallationSchema16Schema,
    exclusions: rWorkflowsManageWorkflowInstallationSchema22Schema,
  });

export const rWorkflowsManageWorkflowInstallationSchema26Schema = z
  .string()
  .min(1)
  .max(64)
  .regex(new RegExp("^[A-Za-z0-9_-]+$"));

export const rWorkflowsManageWorkflowInstallationSchema28Schema = z.literal(1);

export const rWorkflowsManageWorkflowInstallationSchema29Schema = z
  .array(rWorkflowsManageWorkflowInstallationSchema15Schema)
  .min(1)
  .max(2000);

export const rWorkflowsManageWorkflowInstallationSchema30Schema =
  z.literal("action_required");

export const rWorkflowsManageWorkflowInstallationSchema31Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsManageWorkflowInstallationSchema32Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsManageWorkflowInstallationSchema33Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsManageWorkflowInstallationSchema36Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rWorkflowsManageWorkflowInstallationSchema37Schema = z
  .string()
  .min(1)
  .max(1024);

export const rWorkflowsManageWorkflowInstallationSchema38Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsManageWorkflowInstallationSchema39Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsManageWorkflowInstallationSchema35Schema =
  z.strictObject({
    storeId: rWorkflowsManageWorkflowInstallationSchema36Schema,
    storeName: z.string().min(1).max(255),
    paths: z
      .array(rWorkflowsManageWorkflowInstallationSchema37Schema)
      .min(1)
      .max(100),
    orgCodes: z
      .array(rWorkflowsManageWorkflowInstallationSchema38Schema)
      .min(1)
      .max(100)
      .optional(),
    fromDay: rWorkflowsManageWorkflowInstallationSchema39Schema,
    untilDay: rWorkflowsManageWorkflowInstallationSchema39Schema.optional(),
  });

export const rWorkflowsManageWorkflowInstallationSchema34Schema = z
  .array(rWorkflowsManageWorkflowInstallationSchema35Schema)
  .max(1000);

export const rWorkflowsManageWorkflowInstallationSchema41Schema =
  z.strictObject({
    path: rWorkflowsManageWorkflowInstallationSchema37Schema,
    departmentId: rWorkflowsManageWorkflowInstallationSchema36Schema,
  });

export const rWorkflowsManageWorkflowInstallationSchema40Schema = z
  .array(rWorkflowsManageWorkflowInstallationSchema41Schema)
  .max(2000);

export const rWorkflowsManageWorkflowInstallationSchema42Schema = z.boolean();

export const rWorkflowsManageWorkflowInstallationSchema43Schema =
  rWorkflowsManageWorkflowInstallationSchema26Schema;

export const rWorkflowsManageWorkflowInstallationSchema46Schema = z
  .string()
  .regex(new RegExp("^[A-Za-z0-9._:@-]{1,128}$"));

export const rWorkflowsManageWorkflowInstallationSchema45Schema =
  z.strictObject({
    chatId: rWorkflowsManageWorkflowInstallationSchema46Schema,
    chatType: z.enum(["single", "group"]),
  });

export const rWorkflowsManageWorkflowInstallationSchema44Schema = z
  .array(rWorkflowsManageWorkflowInstallationSchema45Schema)
  .max(20);

export const rWorkflowsManageWorkflowInstallationSchema47Schema = z.enum([
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
  "item_sales",
  "coupon_redemptions",
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
]);

export const rWorkflowsManageWorkflowInstallationSchema27Schema =
  z.strictObject({
    schemaVersion: rWorkflowsManageWorkflowInstallationSchema28Schema,
    storeNames: rWorkflowsManageWorkflowInstallationSchema29Schema,
    notificationPolicy: rWorkflowsManageWorkflowInstallationSchema30Schema,
    type: z.literal("meituan-daily-ingestion"),
    lecai: z
      .strictObject({
        companyRef: rWorkflowsManageWorkflowInstallationSchema31Schema,
        accountRef:
          rWorkflowsManageWorkflowInstallationSchema32Schema.optional(),
        companyName:
          rWorkflowsManageWorkflowInstallationSchema33Schema.optional(),
        stores: rWorkflowsManageWorkflowInstallationSchema34Schema,
        departments: rWorkflowsManageWorkflowInstallationSchema40Schema,
      })
      .optional(),
    wecomNotification: z
      .strictObject({
        enabled: rWorkflowsManageWorkflowInstallationSchema42Schema,
        botId: rWorkflowsManageWorkflowInstallationSchema43Schema.optional(),
        targets: rWorkflowsManageWorkflowInstallationSchema44Schema,
      })
      .optional(),
    menuVersion: z.literal(1).optional(),
    hqAccountRef: rWorkflowsManageWorkflowInstallationSchema15Schema.optional(),
    datasets: z
      .array(rWorkflowsManageWorkflowInstallationSchema47Schema)
      .min(1)
      .max(12),
    orderScope: z.literal("settled_only"),
    cleanupPolicy: z.literal("confirmed_files_only"),
  });

export const rWorkflowsManageWorkflowInstallationSchema50Schema =
  rWorkflowsManageWorkflowInstallationSchema18Schema;

export const rWorkflowsManageWorkflowInstallationSchema49Schema =
  z.strictObject({
    source: rWorkflowsManageWorkflowInstallationSchema50Schema,
    feedbackId: rWorkflowsManageWorkflowInstallationSchema15Schema,
    reason: z.string().min(1).max(2000),
    purpose: z.literal("exclude_source_record"),
  });

export const rWorkflowsManageWorkflowInstallationSchema51Schema = z.enum([
  "meituan",
  "dianping",
]);

export const rWorkflowsManageWorkflowInstallationSchema53Schema = z.boolean();

export const rWorkflowsManageWorkflowInstallationSchema55Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const rWorkflowsManageWorkflowInstallationSchema54Schema = z
  .array(rWorkflowsManageWorkflowInstallationSchema55Schema)
  .max(20);

export const rWorkflowsManageWorkflowInstallationSchema56Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const rWorkflowsManageWorkflowInstallationSchema52Schema =
  z.strictObject({
    enabled: rWorkflowsManageWorkflowInstallationSchema53Schema,
    recipients: rWorkflowsManageWorkflowInstallationSchema54Schema,
    allowedSender:
      rWorkflowsManageWorkflowInstallationSchema56Schema.optional(),
  });

export const rWorkflowsManageWorkflowInstallationSchema57Schema = z.boolean();

export const rWorkflowsManageWorkflowInstallationSchema59Schema =
  z.strictObject({
    storeNames: rWorkflowsManageWorkflowInstallationSchema29Schema,
    botId: rWorkflowsManageWorkflowInstallationSchema26Schema,
    targets: rWorkflowsManageWorkflowInstallationSchema44Schema,
  });

export const rWorkflowsManageWorkflowInstallationSchema58Schema = z
  .array(rWorkflowsManageWorkflowInstallationSchema59Schema)
  .max(100);

export const rWorkflowsManageWorkflowInstallationSchema48Schema =
  z.strictObject({
    schemaVersion: rWorkflowsManageWorkflowInstallationSchema28Schema,
    storeNames: rWorkflowsManageWorkflowInstallationSchema29Schema,
    notificationPolicy: rWorkflowsManageWorkflowInstallationSchema30Schema,
    type: z.literal("meituan-review-operations"),
    executionPolicy: z.strictObject({
      id: z.literal("verified-review-operations"),
      version: z.literal(1),
    }),
    ignoredReviewIdentities: z
      .array(rWorkflowsManageWorkflowInstallationSchema49Schema)
      .max(2000),
    channels: z
      .array(rWorkflowsManageWorkflowInstallationSchema51Schema)
      .min(1)
      .max(2),
    publication: z.strictObject({
      enabled: z.boolean(),
      storeNames: z
        .array(rWorkflowsManageWorkflowInstallationSchema15Schema)
        .max(2000),
    }),
    brandFacts: z.string().max(20000),
    tone: z.string().max(2000),
    draftNotification: rWorkflowsManageWorkflowInstallationSchema52Schema,
    wecomNotification: z
      .strictObject({
        enabled: rWorkflowsManageWorkflowInstallationSchema57Schema,
        rules: rWorkflowsManageWorkflowInstallationSchema58Schema,
      })
      .optional(),
    cleanupPolicy: z.literal("complete_run_only"),
  });

export const rWorkflowsManageWorkflowInstallationSchema61Schema =
  z.strictObject({
    name: rWorkflowsManageWorkflowInstallationSchema15Schema,
    storeNames: rWorkflowsManageWorkflowInstallationSchema29Schema,
  });

export const rWorkflowsManageWorkflowInstallationSchema62Schema = z.boolean();

export const rWorkflowsManageWorkflowInstallationSchema63Schema =
  rWorkflowsManageWorkflowInstallationSchema46Schema;

export const rWorkflowsManageWorkflowInstallationSchema64Schema = z.enum([
  "host",
  "server",
]);

export const rWorkflowsManageWorkflowInstallationSchema65Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsManageWorkflowInstallationSchema60Schema =
  z.strictObject({
    schemaVersion: rWorkflowsManageWorkflowInstallationSchema28Schema,
    storeNames: rWorkflowsManageWorkflowInstallationSchema29Schema,
    notificationPolicy: rWorkflowsManageWorkflowInstallationSchema30Schema,
    type: z.literal("weekly-business-report"),
    groups: z
      .array(rWorkflowsManageWorkflowInstallationSchema61Schema)
      .max(100),
    delivery: rWorkflowsManageWorkflowInstallationSchema52Schema,
    wecomDelivery: z
      .strictObject({
        enabled: rWorkflowsManageWorkflowInstallationSchema62Schema,
        botId: rWorkflowsManageWorkflowInstallationSchema63Schema.optional(),
        mode: rWorkflowsManageWorkflowInstallationSchema64Schema.optional(),
        effectiveFrom:
          rWorkflowsManageWorkflowInstallationSchema65Schema.optional(),
        targets: rWorkflowsManageWorkflowInstallationSchema44Schema,
      })
      .optional(),
    cleanupPolicy: z.literal("retain_final_report"),
  });

export const rWorkflowsManageWorkflowInstallationSchema67Schema = z.enum([
  "codex",
  "workbuddy",
]);

export const rWorkflowsManageWorkflowInstallationSchema68Schema = z.enum([
  "macos",
  "windows",
]);

export const rWorkflowsManageWorkflowInstallationSchema69Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsManageWorkflowInstallationSchema70Schema =
  z.literal("Asia/Shanghai");

export const rWorkflowsManageWorkflowInstallationSchema71Schema =
  rWorkflowsManageWorkflowInstallationSchema15Schema;

export const rWorkflowsManageWorkflowInstallationSchema72Schema = z.enum([
  "minimal",
  "low",
  "medium",
  "high",
  "xhigh",
  "max",
  "ultra",
]);

export const rWorkflowsManageWorkflowInstallationSchema73Schema = z.enum([
  "paused",
  "enabled",
]);

export const rWorkflowsManageWorkflowInstallationSchema74Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const rWorkflowsManageWorkflowInstallationSchema66Schema =
  z.strictObject({
    host: rWorkflowsManageWorkflowInstallationSchema67Schema,
    platform: rWorkflowsManageWorkflowInstallationSchema68Schema,
    taskId: rWorkflowsManageWorkflowInstallationSchema26Schema,
    projectRef: rWorkflowsManageWorkflowInstallationSchema26Schema,
    cron: rWorkflowsManageWorkflowInstallationSchema69Schema,
    timezone: rWorkflowsManageWorkflowInstallationSchema70Schema,
    model: rWorkflowsManageWorkflowInstallationSchema71Schema.optional(),
    reasoningEffort:
      rWorkflowsManageWorkflowInstallationSchema72Schema.optional(),
    state: rWorkflowsManageWorkflowInstallationSchema73Schema,
    verifiedAt: rWorkflowsManageWorkflowInstallationSchema74Schema,
  });

export const rWorkflowsManageWorkflowInstallationSchema80Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsManageWorkflowInstallationSchema79Schema =
  z.strictObject({
    startDate: rWorkflowsManageWorkflowInstallationSchema80Schema,
    endDate: rWorkflowsManageWorkflowInstallationSchema80Schema,
  });

export const rWorkflowsManageWorkflowInstallationSchema81Schema = z
  .array(rWorkflowsManageWorkflowInstallationSchema15Schema)
  .max(2000);

export const rWorkflowsManageWorkflowInstallationSchema82Schema =
  z.literal("upload");

export const rWorkflowsManageWorkflowInstallationSchema83Schema = z.enum([
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
  "item_sales",
  "coupon_redemptions",
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
  "coupon_redemptions_partial",
]);

export const rWorkflowsManageWorkflowInstallationSchema84Schema =
  rWorkflowsManageWorkflowInstallationSchema15Schema;

export const rWorkflowsManageWorkflowInstallationSchema85Schema =
  rWorkflowsManageWorkflowInstallationSchema80Schema;

export const rWorkflowsManageWorkflowInstallationSchema86Schema =
  rWorkflowsManageWorkflowInstallationSchema26Schema;

export const rWorkflowsManageWorkflowInstallationSchema87Schema =
  z.literal("settled_only");

export const rWorkflowsManageWorkflowInstallationSchema88Schema =
  z.literal("email");

export const rWorkflowsManageWorkflowInstallationSchema89Schema = z.enum([
  "review_drafts",
  "weekly_report",
  "exception",
]);

export const rWorkflowsManageWorkflowInstallationSchema90Schema =
  rWorkflowsManageWorkflowInstallationSchema54Schema;

export const rWorkflowsManageWorkflowInstallationSchema91Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const rWorkflowsManageWorkflowInstallationSchema93Schema =
  z.strictObject({
    source: rWorkflowsManageWorkflowInstallationSchema50Schema,
    feedbackId: rWorkflowsManageWorkflowInstallationSchema15Schema,
    recipient: z
      .string()
      .max(254)
      .regex(
        new RegExp(
          "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
        ),
      ),
  });

export const rWorkflowsManageWorkflowInstallationSchema92Schema = z
  .array(rWorkflowsManageWorkflowInstallationSchema93Schema)
  .max(100);

export const rWorkflowsManageWorkflowInstallationSchema78Schema = z.union([
  z.strictObject({
    storeNames: rWorkflowsManageWorkflowInstallationSchema29Schema,
    window: rWorkflowsManageWorkflowInstallationSchema79Schema,
    kind: z.literal("attendance"),
    companyRef: z.string().min(1).max(128),
    sourceHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
  }),
  z.strictObject({
    storeNames: rWorkflowsManageWorkflowInstallationSchema81Schema,
    window: rWorkflowsManageWorkflowInstallationSchema79Schema,
    kind: rWorkflowsManageWorkflowInstallationSchema82Schema,
    dataset: rWorkflowsManageWorkflowInstallationSchema83Schema,
    accountRef: rWorkflowsManageWorkflowInstallationSchema84Schema.optional(),
    weekStart: rWorkflowsManageWorkflowInstallationSchema85Schema.optional(),
    refreshId: rWorkflowsManageWorkflowInstallationSchema86Schema.optional(),
    orderScope: rWorkflowsManageWorkflowInstallationSchema87Schema.optional(),
    sourceHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
    metadataHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
  }),
  z.strictObject({
    storeNames: rWorkflowsManageWorkflowInstallationSchema29Schema,
    window: rWorkflowsManageWorkflowInstallationSchema79Schema,
    kind: z.literal("download"),
    dataset: z.enum([
      "business",
      "dishes",
      "in_store_orders",
      "takeaway_orders",
    ]),
    manifestHash: rWorkflowsManageWorkflowInstallationSchema4Schema.optional(),
  }),
  z.strictObject({
    storeNames: rWorkflowsManageWorkflowInstallationSchema29Schema,
    window: rWorkflowsManageWorkflowInstallationSchema79Schema,
    kind: z.literal("review_sync"),
    source: rWorkflowsManageWorkflowInstallationSchema50Schema,
    observedFactsHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
  }),
  z.strictObject({
    kind: z.literal("review_publish"),
    storeName: rWorkflowsManageWorkflowInstallationSchema15Schema,
    source: rWorkflowsManageWorkflowInstallationSchema50Schema,
    feedbackId: rWorkflowsManageWorkflowInstallationSchema15Schema,
    purpose: z.literal("customer_reply"),
  }),
  z.strictObject({
    storeNames: rWorkflowsManageWorkflowInstallationSchema29Schema,
    window: rWorkflowsManageWorkflowInstallationSchema79Schema,
    kind: rWorkflowsManageWorkflowInstallationSchema88Schema,
    purpose: rWorkflowsManageWorkflowInstallationSchema89Schema,
    recipients: rWorkflowsManageWorkflowInstallationSchema90Schema,
    sender: rWorkflowsManageWorkflowInstallationSchema91Schema,
    deliveryVersion: rWorkflowsManageWorkflowInstallationSchema9Schema,
    reviewIdentities:
      rWorkflowsManageWorkflowInstallationSchema92Schema.optional(),
  }),
  z.strictObject({
    storeNames: rWorkflowsManageWorkflowInstallationSchema29Schema,
    window: rWorkflowsManageWorkflowInstallationSchema79Schema,
    kind: z.literal("wecom"),
    botId: rWorkflowsManageWorkflowInstallationSchema46Schema,
    target: rWorkflowsManageWorkflowInstallationSchema45Schema,
    part: z.enum(["message", "attachment"]),
    deliveryVersion: rWorkflowsManageWorkflowInstallationSchema9Schema,
  }),
]);

export const rWorkflowsManageWorkflowInstallationSchema94Schema =
  rWorkflowsManageWorkflowInstallationSchema4Schema;

export const rWorkflowsManageWorkflowInstallationSchema95Schema =
  rWorkflowsManageWorkflowInstallationSchema26Schema;

export const rWorkflowsManageWorkflowInstallationSchema77Schema =
  z.strictObject({
    actionId: rWorkflowsManageWorkflowInstallationSchema26Schema,
    identity: rWorkflowsManageWorkflowInstallationSchema78Schema,
    artifactHash: rWorkflowsManageWorkflowInstallationSchema94Schema.optional(),
    correlationMarker:
      rWorkflowsManageWorkflowInstallationSchema95Schema.optional(),
  });

export const rWorkflowsManageWorkflowInstallationSchema97Schema = z.enum([
  "confirmed",
  "failed",
  "unknown",
]);

export const rWorkflowsManageWorkflowInstallationSchema98Schema = z.enum([
  "service_status",
  "launcher_transfer",
  "provider_readback",
  "wecom_send_ack",
  "smedc_readback",
  "manual_resolution",
  "request_rejected",
  "transport_unknown",
]);

export const rWorkflowsManageWorkflowInstallationSchema99Schema =
  rWorkflowsManageWorkflowInstallationSchema15Schema;

export const rWorkflowsManageWorkflowInstallationSchema101Schema = z
  .number()
  .int()
  .min(0)
  .max(9007199254740991);

export const rWorkflowsManageWorkflowInstallationSchema102Schema =
  z.strictObject({
    storeId: rWorkflowsManageWorkflowInstallationSchema36Schema,
    day: rWorkflowsManageWorkflowInstallationSchema39Schema,
    version: rWorkflowsManageWorkflowInstallationSchema101Schema,
    changed: z.boolean(),
    rows: rWorkflowsManageWorkflowInstallationSchema101Schema,
  });

export const rWorkflowsManageWorkflowInstallationSchema100Schema =
  z.strictObject({
    action: z.literal("import_external_attendance"),
    receiptId: rWorkflowsManageWorkflowInstallationSchema36Schema,
    created: rWorkflowsManageWorkflowInstallationSchema101Schema,
    linked: rWorkflowsManageWorkflowInstallationSchema101Schema,
    pending: rWorkflowsManageWorkflowInstallationSchema101Schema,
    days: z
      .array(rWorkflowsManageWorkflowInstallationSchema102Schema)
      .min(1)
      .max(1000),
  });

export const rWorkflowsManageWorkflowInstallationSchema103Schema =
  rWorkflowsManageWorkflowInstallationSchema15Schema;

export const rWorkflowsManageWorkflowInstallationSchema104Schema =
  rWorkflowsManageWorkflowInstallationSchema4Schema;

export const rWorkflowsManageWorkflowInstallationSchema105Schema = z
  .string()
  .max(2000);

export const rWorkflowsManageWorkflowInstallationSchema106Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const rWorkflowsManageWorkflowInstallationSchema107Schema =
  z.strictObject({
    identityHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
    manifestHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
    resultHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
    launcherVersion: z.string().regex(new RegExp("^\\d+\\.\\d+\\.\\d+$")),
    verifiedAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
    partitionCount: z.number().int().min(0).max(100000),
    fileCount: z.number().int().min(0).max(100000),
    totalByteSize: z.string().regex(new RegExp("^\\d{1,20}$")),
    totalRowCount: z.string().regex(new RegExp("^\\d{1,20}$")),
    requestId: rWorkflowsManageWorkflowInstallationSchema26Schema.optional(),
  });

export const rWorkflowsManageWorkflowInstallationSchema108Schema =
  z.strictObject({
    identityHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
    observedFactsHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
    resultHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
    recordIds: z
      .array(rWorkflowsManageWorkflowInstallationSchema26Schema)
      .min(1)
      .max(1000),
    observedAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
    outcome: z.literal("matched"),
    reviewCount: z.number().int().max(1000).gt(0),
    matchedCount: z.number().int().max(1000).gt(0),
  });

export const rWorkflowsManageWorkflowInstallationSchema109Schema =
  z.strictObject({
    identityHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
    artifactHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
    correlationMarker: rWorkflowsManageWorkflowInstallationSchema26Schema,
    acceptedAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
  });

export const rWorkflowsManageWorkflowInstallationSchema110Schema =
  z.strictObject({
    identityHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
    artifactHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
    correlationMarker: rWorkflowsManageWorkflowInstallationSchema26Schema,
    providerReceiptId: rWorkflowsManageWorkflowInstallationSchema15Schema,
    observedAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
    outcome: z.enum(["published", "sent", "not_executed"]),
  });

export const rWorkflowsManageWorkflowInstallationSchema96Schema =
  z.strictObject({
    actionId: rWorkflowsManageWorkflowInstallationSchema26Schema,
    state: rWorkflowsManageWorkflowInstallationSchema97Schema,
    evidence: rWorkflowsManageWorkflowInstallationSchema98Schema,
    receiptId: rWorkflowsManageWorkflowInstallationSchema99Schema.optional(),
    attendance: rWorkflowsManageWorkflowInstallationSchema100Schema.optional(),
    jobId: rWorkflowsManageWorkflowInstallationSchema103Schema.optional(),
    resultHash: rWorkflowsManageWorkflowInstallationSchema104Schema.optional(),
    reason: rWorkflowsManageWorkflowInstallationSchema105Schema.optional(),
    verifiedAt: rWorkflowsManageWorkflowInstallationSchema106Schema,
    launcherTransfer:
      rWorkflowsManageWorkflowInstallationSchema107Schema.optional(),
    smedcReadback:
      rWorkflowsManageWorkflowInstallationSchema108Schema.optional(),
    wecomSendAck:
      rWorkflowsManageWorkflowInstallationSchema109Schema.optional(),
    providerReadback:
      rWorkflowsManageWorkflowInstallationSchema110Schema.optional(),
  });

export const rWorkflowsManageWorkflowInstallationSchema76Schema =
  z.strictObject({
    legacyKeyHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
    intent: rWorkflowsManageWorkflowInstallationSchema77Schema,
    receipt: rWorkflowsManageWorkflowInstallationSchema96Schema,
  });

export const rWorkflowsManageWorkflowInstallationSchema75Schema = z
  .array(rWorkflowsManageWorkflowInstallationSchema76Schema)
  .max(100);

export const rWorkflowsManageWorkflowInstallationSchema113Schema = z.enum([
  "business",
  "evidence",
]);

export const rWorkflowsManageWorkflowInstallationSchema114Schema = z.enum([
  "open",
  "waived",
  "resolved",
]);

export const rWorkflowsManageWorkflowInstallationSchema115Schema = z.enum([
  "preparing",
  "collecting",
  "validating",
  "processing",
  "delivering",
  "verifying",
  "cleaning",
  "finished",
]);

export const rWorkflowsManageWorkflowInstallationSchema116Schema = z.union([
  z.strictObject({
    kind: z.literal("dataset"),
    dataset: z.enum([
      "business",
      "dishes",
      "in_store_orders",
      "takeaway_orders",
      "combo_sales",
      "delivery_ledger",
      "item_sales",
      "coupon_redemptions",
      "store_dish_catalog",
      "store_cost_cards",
      "dish_catalog",
      "cost_cards",
    ]),
    storeNames: rWorkflowsManageWorkflowInstallationSchema29Schema,
    window: rWorkflowsManageWorkflowInstallationSchema79Schema,
  }),
  z.strictObject({
    kind: z.literal("reviews"),
    source: rWorkflowsManageWorkflowInstallationSchema50Schema,
    storeName: rWorkflowsManageWorkflowInstallationSchema15Schema,
    window: rWorkflowsManageWorkflowInstallationSchema79Schema,
    feedbackId: rWorkflowsManageWorkflowInstallationSchema15Schema.optional(),
  }),
  z.strictObject({
    kind: z.literal("report"),
    storeNames: rWorkflowsManageWorkflowInstallationSchema29Schema,
    window: rWorkflowsManageWorkflowInstallationSchema79Schema,
  }),
  z.strictObject({
    kind: z.literal("unknown_scope"),
    reason: z.enum([
      "scope_not_preserved",
      "missing_local_evidence",
      "ambiguous_source_identity",
    ]),
  }),
]);

export const rWorkflowsManageWorkflowInstallationSchema117Schema =
  rWorkflowsManageWorkflowInstallationSchema26Schema;

export const rWorkflowsManageWorkflowInstallationSchema118Schema =
  rWorkflowsManageWorkflowInstallationSchema4Schema;

export const rWorkflowsManageWorkflowInstallationSchema119Schema = z
  .string()
  .min(1)
  .max(2000);

export const rWorkflowsManageWorkflowInstallationSchema112Schema =
  z.strictObject({
    itemId: rWorkflowsManageWorkflowInstallationSchema26Schema,
    kind: rWorkflowsManageWorkflowInstallationSchema113Schema,
    disposition: rWorkflowsManageWorkflowInstallationSchema114Schema,
    stage: rWorkflowsManageWorkflowInstallationSchema115Schema,
    scope: rWorkflowsManageWorkflowInstallationSchema116Schema,
    evidenceRef: rWorkflowsManageWorkflowInstallationSchema117Schema.optional(),
    evidenceHash:
      rWorkflowsManageWorkflowInstallationSchema118Schema.optional(),
    resolutionReason:
      rWorkflowsManageWorkflowInstallationSchema119Schema.optional(),
  });

export const rWorkflowsManageWorkflowInstallationSchema111Schema = z
  .array(rWorkflowsManageWorkflowInstallationSchema112Schema)
  .max(100);

export const rWorkflowsManageWorkflowInstallationSchema122Schema = z.enum([
  "source_conflict",
  "missing_receipt",
  "unknown_action",
  "missing_local_evidence",
]);

export const rWorkflowsManageWorkflowInstallationSchema123Schema =
  rWorkflowsManageWorkflowInstallationSchema4Schema;

export const rWorkflowsManageWorkflowInstallationSchema124Schema =
  rWorkflowsManageWorkflowInstallationSchema77Schema;

export const rWorkflowsManageWorkflowInstallationSchema125Schema =
  rWorkflowsManageWorkflowInstallationSchema96Schema;

export const rWorkflowsManageWorkflowInstallationSchema121Schema =
  z.strictObject({
    code: rWorkflowsManageWorkflowInstallationSchema122Schema,
    sourceRef: rWorkflowsManageWorkflowInstallationSchema26Schema,
    evidenceHash:
      rWorkflowsManageWorkflowInstallationSchema123Schema.optional(),
    intent: rWorkflowsManageWorkflowInstallationSchema124Schema.optional(),
    receipt: rWorkflowsManageWorkflowInstallationSchema125Schema.optional(),
  });

export const rWorkflowsManageWorkflowInstallationSchema120Schema = z
  .array(rWorkflowsManageWorkflowInstallationSchema121Schema)
  .max(100);

export const rWorkflowsManageWorkflowInstallationSchema25Schema =
  z.strictObject({
    workflowId: rWorkflowsManageWorkflowInstallationSchema26Schema,
    configuration: z.union([
      rWorkflowsManageWorkflowInstallationSchema27Schema,
      rWorkflowsManageWorkflowInstallationSchema48Schema,
      rWorkflowsManageWorkflowInstallationSchema60Schema,
    ]),
    hostSnapshot: rWorkflowsManageWorkflowInstallationSchema66Schema,
    completedActions: rWorkflowsManageWorkflowInstallationSchema75Schema,
    recoveryItems:
      rWorkflowsManageWorkflowInstallationSchema111Schema.optional(),
    unresolved: rWorkflowsManageWorkflowInstallationSchema120Schema,
  });

export const rWorkflowsManageWorkflowInstallationSchema24Schema = z
  .array(rWorkflowsManageWorkflowInstallationSchema25Schema)
  .min(1)
  .max(3);

export const rWorkflowsManageWorkflowInstallationSchema8Schema = z.strictObject(
  {
    sourceSnapshotHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
    targetVersion: rWorkflowsManageWorkflowInstallationSchema9Schema,
    integration: rWorkflowsManageWorkflowInstallationSchema10Schema,
    workflows: rWorkflowsManageWorkflowInstallationSchema24Schema,
  },
);

export const rWorkflowsManageWorkflowInstallationSchema126Schema = z.string();

export const rWorkflowsManageWorkflowInstallationSchema127Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const rWorkflowsManageWorkflowInstallationSchema128Schema = z.union([
  rWorkflowsManageWorkflowInstallationSchema127Schema,
  z.null(),
]);

export const rWorkflowsManageWorkflowInstallationSchema129Schema = z
  .number()
  .int()
  .min(-9007199254740991)
  .max(9007199254740991);

export const rWorkflowsManageWorkflowInstallationSchema130Schema = z
  .number()
  .int()
  .min(-9007199254740991)
  .max(9007199254740991);

export const rWorkflowsManageWorkflowInstallationSchema131Schema = z.union([
  rWorkflowsManageWorkflowInstallationSchema4Schema,
  z.null(),
]);

export const rWorkflowsManageWorkflowInstallationSchema132Schema = z
  .number()
  .int()
  .min(-9007199254740991)
  .max(9007199254740991);

export const rWorkflowsManageWorkflowInstallationSchema133Schema = z
  .number()
  .int()
  .min(-9007199254740991)
  .max(9007199254740991);

export const rWorkflowsManageWorkflowInstallationSchema134Schema = z.array(
  z.strictObject({
    workflowId: z.string(),
    version: z.number().int().min(-9007199254740991).max(9007199254740991),
    controlVersion: z
      .number()
      .int()
      .min(-9007199254740991)
      .max(9007199254740991),
    assignmentEpoch: z
      .number()
      .int()
      .min(-9007199254740991)
      .max(9007199254740991),
  }),
);

export const rWorkflowsManageWorkflowInstallationSchema135Schema =
  z.strictObject({
    workflowId: rWorkflowsManageWorkflowInstallationSchema26Schema,
    completedActions: rWorkflowsManageWorkflowInstallationSchema75Schema,
    unresolved: rWorkflowsManageWorkflowInstallationSchema120Schema,
    recoveryItems:
      rWorkflowsManageWorkflowInstallationSchema111Schema.optional(),
  });

export const bWorkflowsManageWorkflowRunSchema0Schema = z
  .string()
  .min(1)
  .max(64)
  .regex(new RegExp("^[A-Za-z0-9_-]+$"));

export const bWorkflowsManageWorkflowRunSchema1Schema = z
  .number()
  .int()
  .min(0)
  .max(4294967295);

export const bWorkflowsManageWorkflowRunSchema3Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bWorkflowsManageWorkflowRunSchema2Schema = z.strictObject({
  startDate: bWorkflowsManageWorkflowRunSchema3Schema,
  endDate: bWorkflowsManageWorkflowRunSchema3Schema,
});

export const bWorkflowsManageWorkflowRunSchema4Schema = z.literal("start");

export const bWorkflowsManageWorkflowRunSchema5Schema = z
  .string()
  .regex(new RegExp("^\\d+\\.\\d+\\.\\d+$"));

export const bWorkflowsManageWorkflowRunSchema6Schema = z.enum([
  "scheduled",
  "backfill",
]);

export const bWorkflowsManageWorkflowRunSchema8Schema = z
  .string()
  .regex(new RegExp("^[a-f0-9]{64}$"));

export const bWorkflowsManageWorkflowRunSchema7Schema =
  bWorkflowsManageWorkflowRunSchema8Schema;

export const bWorkflowsManageWorkflowRunSchema9Schema = z
  .string()
  .min(1)
  .max(255);

export const bWorkflowsManageWorkflowRunSchema10Schema = z
  .string()
  .min(1)
  .max(4000);

export const bWorkflowsManageWorkflowRunSchema11Schema = z.strictObject({
  syncActionId: bWorkflowsManageWorkflowRunSchema0Schema,
  recordId: bWorkflowsManageWorkflowRunSchema0Schema,
  feedbackId: bWorkflowsManageWorkflowRunSchema9Schema,
  draft: bWorkflowsManageWorkflowRunSchema10Schema,
});

export const bWorkflowsManageWorkflowRunSchema14Schema = z
  .array(bWorkflowsManageWorkflowRunSchema9Schema)
  .min(1)
  .max(2000);

export const bWorkflowsManageWorkflowRunSchema15Schema = z
  .array(bWorkflowsManageWorkflowRunSchema9Schema)
  .max(2000);

export const bWorkflowsManageWorkflowRunSchema16Schema = z.literal("upload");

export const bWorkflowsManageWorkflowRunSchema17Schema = z.enum([
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
  "item_sales",
  "coupon_redemptions",
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
  "coupon_redemptions_partial",
]);

export const bWorkflowsManageWorkflowRunSchema18Schema =
  bWorkflowsManageWorkflowRunSchema9Schema;

export const bWorkflowsManageWorkflowRunSchema19Schema =
  bWorkflowsManageWorkflowRunSchema3Schema;

export const bWorkflowsManageWorkflowRunSchema20Schema =
  bWorkflowsManageWorkflowRunSchema0Schema;

export const bWorkflowsManageWorkflowRunSchema21Schema =
  z.literal("settled_only");

export const bWorkflowsManageWorkflowRunSchema23Schema = z.enum([
  "meituan_erp",
  "meituan_reviews",
]);

export const bWorkflowsManageWorkflowRunSchema24Schema = z.enum([
  "erp",
  "meituan",
  "dianping",
]);

export const bWorkflowsManageWorkflowRunSchema25Schema =
  bWorkflowsManageWorkflowRunSchema9Schema;

export const bWorkflowsManageWorkflowRunSchema22Schema = z.strictObject({
  product: bWorkflowsManageWorkflowRunSchema23Schema,
  channel: bWorkflowsManageWorkflowRunSchema24Schema,
  accountRef: bWorkflowsManageWorkflowRunSchema9Schema,
  sourceStoreId: bWorkflowsManageWorkflowRunSchema25Schema.optional(),
  sourceStoreName: bWorkflowsManageWorkflowRunSchema9Schema,
});

export const bWorkflowsManageWorkflowRunSchema26Schema = z.literal("email");

export const bWorkflowsManageWorkflowRunSchema27Schema = z.enum([
  "review_drafts",
  "weekly_report",
  "exception",
]);

export const bWorkflowsManageWorkflowRunSchema29Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const bWorkflowsManageWorkflowRunSchema28Schema = z
  .array(bWorkflowsManageWorkflowRunSchema29Schema)
  .max(20);

export const bWorkflowsManageWorkflowRunSchema30Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const bWorkflowsManageWorkflowRunSchema32Schema = z.strictObject({
  source: bWorkflowsManageWorkflowRunSchema22Schema,
  feedbackId: bWorkflowsManageWorkflowRunSchema9Schema,
  recipient: z
    .string()
    .max(254)
    .regex(
      new RegExp(
        "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
      ),
    ),
});

export const bWorkflowsManageWorkflowRunSchema31Schema = z
  .array(bWorkflowsManageWorkflowRunSchema32Schema)
  .max(100);

export const bWorkflowsManageWorkflowRunSchema33Schema = z
  .string()
  .regex(new RegExp("^[A-Za-z0-9._:@-]{1,128}$"));

export const bWorkflowsManageWorkflowRunSchema13Schema = z.union([
  z.strictObject({
    storeNames: bWorkflowsManageWorkflowRunSchema14Schema,
    window: bWorkflowsManageWorkflowRunSchema2Schema,
    kind: z.literal("attendance"),
    companyRef: z.string().min(1).max(128),
    sourceHash: bWorkflowsManageWorkflowRunSchema8Schema,
  }),
  z.strictObject({
    storeNames: bWorkflowsManageWorkflowRunSchema15Schema,
    window: bWorkflowsManageWorkflowRunSchema2Schema,
    kind: bWorkflowsManageWorkflowRunSchema16Schema,
    dataset: bWorkflowsManageWorkflowRunSchema17Schema,
    accountRef: bWorkflowsManageWorkflowRunSchema18Schema.optional(),
    weekStart: bWorkflowsManageWorkflowRunSchema19Schema.optional(),
    refreshId: bWorkflowsManageWorkflowRunSchema20Schema.optional(),
    orderScope: bWorkflowsManageWorkflowRunSchema21Schema.optional(),
    sourceHash: bWorkflowsManageWorkflowRunSchema8Schema,
    metadataHash: bWorkflowsManageWorkflowRunSchema8Schema,
  }),
  z.strictObject({
    storeNames: bWorkflowsManageWorkflowRunSchema14Schema,
    window: bWorkflowsManageWorkflowRunSchema2Schema,
    kind: z.literal("download"),
    dataset: z.enum([
      "business",
      "dishes",
      "in_store_orders",
      "takeaway_orders",
    ]),
    manifestHash: bWorkflowsManageWorkflowRunSchema8Schema.optional(),
  }),
  z.strictObject({
    storeNames: bWorkflowsManageWorkflowRunSchema14Schema,
    window: bWorkflowsManageWorkflowRunSchema2Schema,
    kind: z.literal("review_sync"),
    source: bWorkflowsManageWorkflowRunSchema22Schema,
    observedFactsHash: bWorkflowsManageWorkflowRunSchema8Schema,
  }),
  z.strictObject({
    kind: z.literal("review_publish"),
    storeName: bWorkflowsManageWorkflowRunSchema9Schema,
    source: bWorkflowsManageWorkflowRunSchema22Schema,
    feedbackId: bWorkflowsManageWorkflowRunSchema9Schema,
    purpose: z.literal("customer_reply"),
  }),
  z.strictObject({
    storeNames: bWorkflowsManageWorkflowRunSchema14Schema,
    window: bWorkflowsManageWorkflowRunSchema2Schema,
    kind: bWorkflowsManageWorkflowRunSchema26Schema,
    purpose: bWorkflowsManageWorkflowRunSchema27Schema,
    recipients: bWorkflowsManageWorkflowRunSchema28Schema,
    sender: bWorkflowsManageWorkflowRunSchema30Schema,
    deliveryVersion: bWorkflowsManageWorkflowRunSchema1Schema,
    reviewIdentities: bWorkflowsManageWorkflowRunSchema31Schema.optional(),
  }),
  z.strictObject({
    storeNames: bWorkflowsManageWorkflowRunSchema14Schema,
    window: bWorkflowsManageWorkflowRunSchema2Schema,
    kind: z.literal("wecom"),
    botId: bWorkflowsManageWorkflowRunSchema33Schema,
    target: z.strictObject({
      chatId: bWorkflowsManageWorkflowRunSchema33Schema,
      chatType: z.enum(["single", "group"]),
    }),
    part: z.enum(["message", "attachment"]),
    deliveryVersion: bWorkflowsManageWorkflowRunSchema1Schema,
  }),
]);

export const bWorkflowsManageWorkflowRunSchema34Schema =
  bWorkflowsManageWorkflowRunSchema8Schema;

export const bWorkflowsManageWorkflowRunSchema35Schema =
  bWorkflowsManageWorkflowRunSchema0Schema;

export const bWorkflowsManageWorkflowRunSchema12Schema = z.strictObject({
  actionId: bWorkflowsManageWorkflowRunSchema0Schema,
  identity: bWorkflowsManageWorkflowRunSchema13Schema,
  artifactHash: bWorkflowsManageWorkflowRunSchema34Schema.optional(),
  correlationMarker: bWorkflowsManageWorkflowRunSchema35Schema.optional(),
});

export const bWorkflowsManageWorkflowRunSchema37Schema = z.enum([
  "preparing",
  "collecting",
  "validating",
  "processing",
  "delivering",
  "verifying",
  "cleaning",
  "finished",
]);

export const bWorkflowsManageWorkflowRunSchema38Schema = z.enum([
  "running",
  "succeeded",
  "partial",
  "needs_attention",
  "failed",
  "unknown",
]);

export const bWorkflowsManageWorkflowRunSchema41Schema = z.enum([
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
  "item_sales",
  "coupon_redemptions",
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
  "coupon_redemptions_partial",
]);

export const bWorkflowsManageWorkflowRunSchema42Schema = z.enum([
  "observed_zero",
  "no_source",
  "unreadable",
  "incomplete",
  "confirmed",
]);

export const bWorkflowsManageWorkflowRunSchema43Schema =
  bWorkflowsManageWorkflowRunSchema8Schema;

export const bWorkflowsManageWorkflowRunSchema44Schema = z.strictObject({
  version: z.literal(1),
  rowCount: z.literal(0),
  complete: z.literal(true),
  accountRef: bWorkflowsManageWorkflowRunSchema9Schema,
  sourceStoreName: bWorkflowsManageWorkflowRunSchema9Schema,
  filters: z.enum(["all_items_sales_and_returns_unsplit", "all_coupon_events"]),
  observedAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)))$",
      ),
    ),
  confirmConflictHash: bWorkflowsManageWorkflowRunSchema8Schema.optional(),
});

export const bWorkflowsManageWorkflowRunSchema45Schema = z.strictObject({
  source: z.number().int().max(100000).gt(0),
  confirmed: z.number().int().min(0).max(9007199254740991),
  skipped: z.number().int().min(0).max(9007199254740991),
  pending: z.number().int().min(0).max(9007199254740991),
});

export const bWorkflowsManageWorkflowRunSchema40Schema = z.strictObject({
  dataset: bWorkflowsManageWorkflowRunSchema41Schema,
  storeName: bWorkflowsManageWorkflowRunSchema9Schema,
  date: bWorkflowsManageWorkflowRunSchema3Schema,
  status: bWorkflowsManageWorkflowRunSchema42Schema,
  evidenceHash: bWorkflowsManageWorkflowRunSchema43Schema.optional(),
  zeroSource: bWorkflowsManageWorkflowRunSchema44Schema.optional(),
  receiptCounts: bWorkflowsManageWorkflowRunSchema45Schema.optional(),
});

export const bWorkflowsManageWorkflowRunSchema39Schema = z
  .array(bWorkflowsManageWorkflowRunSchema40Schema)
  .max(100);

export const bWorkflowsManageWorkflowRunSchema47Schema = z.strictObject({
  code: z.enum([
    "WORKFLOW_CONFIGURATION_REQUIRED",
    "WORKFLOW_VERSION_INCOMPATIBLE",
    "WORKFLOW_SOURCE_MAPPING_CONFLICT",
    "WORKFLOW_ADMIN_REQUIRED",
    "WORKFLOW_PERMISSION_DENIED",
    "WORKFLOW_INSTALLATION_MISMATCH",
    "WORKFLOW_BUSY",
    "WORKFLOW_CONTROL_REVOKED",
    "WORKFLOW_ACTION_UNKNOWN",
    "WORKFLOW_VERSION_CONFLICT",
    "ORDER_SCOPE_CONFLICT",
    "ORDER_SCOPE_REQUIRED",
    "WORKFLOW_SOURCE_UNAVAILABLE",
  ]),
  actionId: bWorkflowsManageWorkflowRunSchema0Schema.optional(),
  nextStep: z.string().max(2000),
});

export const bWorkflowsManageWorkflowRunSchema46Schema = z
  .array(bWorkflowsManageWorkflowRunSchema47Schema)
  .max(100);

export const bWorkflowsManageWorkflowRunSchema48Schema = z.enum([
  "pending",
  "confirmed_files_cleaned",
  "retained",
  "blocked",
]);

export const bWorkflowsManageWorkflowRunSchema36Schema = z.strictObject({
  phase: bWorkflowsManageWorkflowRunSchema37Schema,
  status: bWorkflowsManageWorkflowRunSchema38Schema,
  observations: bWorkflowsManageWorkflowRunSchema39Schema,
  unresolved: bWorkflowsManageWorkflowRunSchema46Schema,
  cleanup: bWorkflowsManageWorkflowRunSchema48Schema,
});

export const bWorkflowsManageWorkflowRunSchema50Schema = z
  .number()
  .int()
  .min(0)
  .lt(2048);

export const bWorkflowsManageWorkflowRunSchema51Schema = z
  .number()
  .int()
  .max(2048)
  .gt(0);

export const bWorkflowsManageWorkflowRunSchema52Schema = z
  .number()
  .int()
  .max(204800)
  .gt(0);

export const bWorkflowsManageWorkflowRunSchema53Schema = z.enum([
  "finish",
  "record_summary",
]);

export const bWorkflowsManageWorkflowRunSchema49Schema = z.strictObject({
  summaryHash: bWorkflowsManageWorkflowRunSchema8Schema,
  index: bWorkflowsManageWorkflowRunSchema50Schema,
  pageCount: bWorkflowsManageWorkflowRunSchema51Schema,
  totalItems: bWorkflowsManageWorkflowRunSchema52Schema,
  target: bWorkflowsManageWorkflowRunSchema53Schema,
});

export const rWorkflowsManageWorkflowRunSchema0Schema = z
  .string()
  .min(1)
  .max(64)
  .regex(new RegExp("^[A-Za-z0-9_-]+$"));

export const rWorkflowsManageWorkflowRunSchema1Schema = z
  .string()
  .regex(new RegExp("^[a-f0-9]{64}$"));

export const rWorkflowsManageWorkflowRunSchema2Schema = z
  .number()
  .int()
  .min(0)
  .lt(2048);

export const rWorkflowsManageWorkflowRunSchema3Schema = z
  .number()
  .int()
  .max(2048)
  .gt(0);

export const rWorkflowsManageWorkflowRunSchema4Schema = z
  .number()
  .int()
  .max(204800)
  .gt(0);

export const rWorkflowsManageWorkflowRunSchema5Schema = z.enum([
  "finish",
  "record_summary",
]);

export const rWorkflowsManageWorkflowRunSchema7Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsManageWorkflowRunSchema6Schema = z.strictObject({
  startDate: rWorkflowsManageWorkflowRunSchema7Schema,
  endDate: rWorkflowsManageWorkflowRunSchema7Schema,
});

export const rWorkflowsManageWorkflowRunSchema8Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const rWorkflowsManageWorkflowRunSchema9Schema = z.strictObject({
  created: z.number().int().min(0).max(9007199254740991),
  linked: z.number().int().min(0).max(9007199254740991),
  pending: z.number().int().min(0).max(9007199254740991),
  incomplete: z.number().int().min(0).max(9007199254740991),
});

export const rWorkflowsManageWorkflowRunSchema10Schema = z.string();

export const rWorkflowsManageWorkflowRunSchema11Schema = z.string();

export const rWorkflowsManageWorkflowRunSchema12Schema = z.string();

export const rWorkflowsManageWorkflowRunSchema13Schema = z.string();

export const rWorkflowsManageWorkflowRunSchema14Schema = z.string();

export const rWorkflowsManageWorkflowRunSchema15Schema = z
  .number()
  .int()
  .min(-9007199254740991)
  .max(9007199254740991);

export const rWorkflowsManageWorkflowRunSchema16Schema = z
  .number()
  .int()
  .min(-9007199254740991)
  .max(9007199254740991);

export const rWorkflowsManageWorkflowRunSchema17Schema = z
  .number()
  .int()
  .min(-9007199254740991)
  .max(9007199254740991);

export const rWorkflowsManageWorkflowRunSchema18Schema = z
  .number()
  .int()
  .min(-9007199254740991)
  .max(9007199254740991);

export const rWorkflowsManageWorkflowRunSchema19Schema = z.string();

export const rWorkflowsManageWorkflowRunSchema20Schema = z.string();

export const rWorkflowsManageWorkflowRunSchema21Schema = z.string();

export const rWorkflowsManageWorkflowRunSchema22Schema = z.enum([
  "running",
  "succeeded",
  "partial",
  "needs_attention",
  "failed",
  "unknown",
]);

export const rWorkflowsManageWorkflowRunSchema24Schema = z.enum([
  "meituan-daily-ingestion",
  "meituan-review-operations",
  "weekly-business-report",
]);

export const rWorkflowsManageWorkflowRunSchema25Schema =
  rWorkflowsManageWorkflowRunSchema7Schema;

export const rWorkflowsManageWorkflowRunSchema26Schema =
  rWorkflowsManageWorkflowRunSchema6Schema;

export const rWorkflowsManageWorkflowRunSchema27Schema =
  rWorkflowsManageWorkflowRunSchema7Schema;

export const rWorkflowsManageWorkflowRunSchema28Schema =
  rWorkflowsManageWorkflowRunSchema0Schema;

export const rWorkflowsManageWorkflowRunSchema29Schema = z
  .number()
  .int()
  .min(0)
  .max(4294967295);

export const rWorkflowsManageWorkflowRunSchema30Schema = z
  .string()
  .regex(new RegExp("^\\d+\\.\\d+\\.\\d+$"));

export const rWorkflowsManageWorkflowRunSchema32Schema = z.literal(1);

export const rWorkflowsManageWorkflowRunSchema33Schema =
  z.literal("Asia/Shanghai");

export const rWorkflowsManageWorkflowRunSchema36Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsManageWorkflowRunSchema35Schema = z.strictObject({
  product: z.enum(["meituan_erp", "meituan_reviews"]),
  accountRef: rWorkflowsManageWorkflowRunSchema36Schema,
  displayName: rWorkflowsManageWorkflowRunSchema36Schema,
  sourceEnterpriseName: rWorkflowsManageWorkflowRunSchema36Schema,
  sourceGroupName: rWorkflowsManageWorkflowRunSchema36Schema.optional(),
});

export const rWorkflowsManageWorkflowRunSchema34Schema = z
  .array(rWorkflowsManageWorkflowRunSchema35Schema)
  .max(100);

export const rWorkflowsManageWorkflowRunSchema40Schema = z.enum([
  "meituan_erp",
  "meituan_reviews",
]);

export const rWorkflowsManageWorkflowRunSchema41Schema = z.enum([
  "erp",
  "meituan",
  "dianping",
]);

export const rWorkflowsManageWorkflowRunSchema42Schema =
  rWorkflowsManageWorkflowRunSchema36Schema;

export const rWorkflowsManageWorkflowRunSchema39Schema = z.strictObject({
  product: rWorkflowsManageWorkflowRunSchema40Schema,
  channel: rWorkflowsManageWorkflowRunSchema41Schema,
  accountRef: rWorkflowsManageWorkflowRunSchema36Schema,
  sourceStoreId: rWorkflowsManageWorkflowRunSchema42Schema.optional(),
  sourceStoreName: rWorkflowsManageWorkflowRunSchema36Schema,
});

export const rWorkflowsManageWorkflowRunSchema38Schema = z.strictObject({
  source: rWorkflowsManageWorkflowRunSchema39Schema,
  storeName: rWorkflowsManageWorkflowRunSchema36Schema,
});

export const rWorkflowsManageWorkflowRunSchema37Schema = z
  .array(rWorkflowsManageWorkflowRunSchema38Schema)
  .max(2000);

export const rWorkflowsManageWorkflowRunSchema44Schema = z.strictObject({
  source: rWorkflowsManageWorkflowRunSchema39Schema,
  reason: z.string().min(1).max(2000),
});

export const rWorkflowsManageWorkflowRunSchema43Schema = z
  .array(rWorkflowsManageWorkflowRunSchema44Schema)
  .max(2000);

export const rWorkflowsManageWorkflowRunSchema31Schema = z.strictObject({
  schemaVersion: rWorkflowsManageWorkflowRunSchema32Schema,
  timezone: rWorkflowsManageWorkflowRunSchema33Schema,
  sourceAccounts: rWorkflowsManageWorkflowRunSchema34Schema,
  storeMappings: rWorkflowsManageWorkflowRunSchema37Schema,
  exclusions: rWorkflowsManageWorkflowRunSchema43Schema,
});

export const rWorkflowsManageWorkflowRunSchema47Schema = z.literal(1);

export const rWorkflowsManageWorkflowRunSchema48Schema = z
  .array(rWorkflowsManageWorkflowRunSchema36Schema)
  .min(1)
  .max(2000);

export const rWorkflowsManageWorkflowRunSchema49Schema =
  z.literal("action_required");

export const rWorkflowsManageWorkflowRunSchema50Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsManageWorkflowRunSchema51Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsManageWorkflowRunSchema52Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsManageWorkflowRunSchema55Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rWorkflowsManageWorkflowRunSchema56Schema = z
  .string()
  .min(1)
  .max(1024);

export const rWorkflowsManageWorkflowRunSchema57Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsManageWorkflowRunSchema58Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsManageWorkflowRunSchema54Schema = z.strictObject({
  storeId: rWorkflowsManageWorkflowRunSchema55Schema,
  storeName: z.string().min(1).max(255),
  paths: z.array(rWorkflowsManageWorkflowRunSchema56Schema).min(1).max(100),
  orgCodes: z
    .array(rWorkflowsManageWorkflowRunSchema57Schema)
    .min(1)
    .max(100)
    .optional(),
  fromDay: rWorkflowsManageWorkflowRunSchema58Schema,
  untilDay: rWorkflowsManageWorkflowRunSchema58Schema.optional(),
});

export const rWorkflowsManageWorkflowRunSchema53Schema = z
  .array(rWorkflowsManageWorkflowRunSchema54Schema)
  .max(1000);

export const rWorkflowsManageWorkflowRunSchema60Schema = z.strictObject({
  path: rWorkflowsManageWorkflowRunSchema56Schema,
  departmentId: rWorkflowsManageWorkflowRunSchema55Schema,
});

export const rWorkflowsManageWorkflowRunSchema59Schema = z
  .array(rWorkflowsManageWorkflowRunSchema60Schema)
  .max(2000);

export const rWorkflowsManageWorkflowRunSchema61Schema = z.boolean();

export const rWorkflowsManageWorkflowRunSchema62Schema =
  rWorkflowsManageWorkflowRunSchema0Schema;

export const rWorkflowsManageWorkflowRunSchema65Schema = z
  .string()
  .regex(new RegExp("^[A-Za-z0-9._:@-]{1,128}$"));

export const rWorkflowsManageWorkflowRunSchema64Schema = z.strictObject({
  chatId: rWorkflowsManageWorkflowRunSchema65Schema,
  chatType: z.enum(["single", "group"]),
});

export const rWorkflowsManageWorkflowRunSchema63Schema = z
  .array(rWorkflowsManageWorkflowRunSchema64Schema)
  .max(20);

export const rWorkflowsManageWorkflowRunSchema66Schema = z.enum([
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
  "item_sales",
  "coupon_redemptions",
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
]);

export const rWorkflowsManageWorkflowRunSchema46Schema = z.strictObject({
  schemaVersion: rWorkflowsManageWorkflowRunSchema47Schema,
  storeNames: rWorkflowsManageWorkflowRunSchema48Schema,
  notificationPolicy: rWorkflowsManageWorkflowRunSchema49Schema,
  type: z.literal("meituan-daily-ingestion"),
  lecai: z
    .strictObject({
      companyRef: rWorkflowsManageWorkflowRunSchema50Schema,
      accountRef: rWorkflowsManageWorkflowRunSchema51Schema.optional(),
      companyName: rWorkflowsManageWorkflowRunSchema52Schema.optional(),
      stores: rWorkflowsManageWorkflowRunSchema53Schema,
      departments: rWorkflowsManageWorkflowRunSchema59Schema,
    })
    .optional(),
  wecomNotification: z
    .strictObject({
      enabled: rWorkflowsManageWorkflowRunSchema61Schema,
      botId: rWorkflowsManageWorkflowRunSchema62Schema.optional(),
      targets: rWorkflowsManageWorkflowRunSchema63Schema,
    })
    .optional(),
  menuVersion: z.literal(1).optional(),
  hqAccountRef: rWorkflowsManageWorkflowRunSchema36Schema.optional(),
  datasets: z.array(rWorkflowsManageWorkflowRunSchema66Schema).min(1).max(12),
  orderScope: z.literal("settled_only"),
  cleanupPolicy: z.literal("confirmed_files_only"),
});

export const rWorkflowsManageWorkflowRunSchema68Schema = z.strictObject({
  source: rWorkflowsManageWorkflowRunSchema39Schema,
  feedbackId: rWorkflowsManageWorkflowRunSchema36Schema,
  reason: z.string().min(1).max(2000),
  purpose: z.literal("exclude_source_record"),
});

export const rWorkflowsManageWorkflowRunSchema69Schema = z.enum([
  "meituan",
  "dianping",
]);

export const rWorkflowsManageWorkflowRunSchema71Schema = z.boolean();

export const rWorkflowsManageWorkflowRunSchema73Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const rWorkflowsManageWorkflowRunSchema72Schema = z
  .array(rWorkflowsManageWorkflowRunSchema73Schema)
  .max(20);

export const rWorkflowsManageWorkflowRunSchema74Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const rWorkflowsManageWorkflowRunSchema70Schema = z.strictObject({
  enabled: rWorkflowsManageWorkflowRunSchema71Schema,
  recipients: rWorkflowsManageWorkflowRunSchema72Schema,
  allowedSender: rWorkflowsManageWorkflowRunSchema74Schema.optional(),
});

export const rWorkflowsManageWorkflowRunSchema75Schema = z.boolean();

export const rWorkflowsManageWorkflowRunSchema77Schema = z.strictObject({
  storeNames: rWorkflowsManageWorkflowRunSchema48Schema,
  botId: rWorkflowsManageWorkflowRunSchema0Schema,
  targets: rWorkflowsManageWorkflowRunSchema63Schema,
});

export const rWorkflowsManageWorkflowRunSchema76Schema = z
  .array(rWorkflowsManageWorkflowRunSchema77Schema)
  .max(100);

export const rWorkflowsManageWorkflowRunSchema67Schema = z.strictObject({
  schemaVersion: rWorkflowsManageWorkflowRunSchema47Schema,
  storeNames: rWorkflowsManageWorkflowRunSchema48Schema,
  notificationPolicy: rWorkflowsManageWorkflowRunSchema49Schema,
  type: z.literal("meituan-review-operations"),
  executionPolicy: z.strictObject({
    id: z.literal("verified-review-operations"),
    version: z.literal(1),
  }),
  ignoredReviewIdentities: z
    .array(rWorkflowsManageWorkflowRunSchema68Schema)
    .max(2000),
  channels: z.array(rWorkflowsManageWorkflowRunSchema69Schema).min(1).max(2),
  publication: z.strictObject({
    enabled: z.boolean(),
    storeNames: z.array(rWorkflowsManageWorkflowRunSchema36Schema).max(2000),
  }),
  brandFacts: z.string().max(20000),
  tone: z.string().max(2000),
  draftNotification: rWorkflowsManageWorkflowRunSchema70Schema,
  wecomNotification: z
    .strictObject({
      enabled: rWorkflowsManageWorkflowRunSchema75Schema,
      rules: rWorkflowsManageWorkflowRunSchema76Schema,
    })
    .optional(),
  cleanupPolicy: z.literal("complete_run_only"),
});

export const rWorkflowsManageWorkflowRunSchema79Schema = z.strictObject({
  name: rWorkflowsManageWorkflowRunSchema36Schema,
  storeNames: rWorkflowsManageWorkflowRunSchema48Schema,
});

export const rWorkflowsManageWorkflowRunSchema80Schema = z.boolean();

export const rWorkflowsManageWorkflowRunSchema81Schema =
  rWorkflowsManageWorkflowRunSchema65Schema;

export const rWorkflowsManageWorkflowRunSchema82Schema = z.enum([
  "host",
  "server",
]);

export const rWorkflowsManageWorkflowRunSchema83Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsManageWorkflowRunSchema78Schema = z.strictObject({
  schemaVersion: rWorkflowsManageWorkflowRunSchema47Schema,
  storeNames: rWorkflowsManageWorkflowRunSchema48Schema,
  notificationPolicy: rWorkflowsManageWorkflowRunSchema49Schema,
  type: z.literal("weekly-business-report"),
  groups: z.array(rWorkflowsManageWorkflowRunSchema79Schema).max(100),
  delivery: rWorkflowsManageWorkflowRunSchema70Schema,
  wecomDelivery: z
    .strictObject({
      enabled: rWorkflowsManageWorkflowRunSchema80Schema,
      botId: rWorkflowsManageWorkflowRunSchema81Schema.optional(),
      mode: rWorkflowsManageWorkflowRunSchema82Schema.optional(),
      effectiveFrom: rWorkflowsManageWorkflowRunSchema83Schema.optional(),
      targets: rWorkflowsManageWorkflowRunSchema63Schema,
    })
    .optional(),
  cleanupPolicy: z.literal("retain_final_report"),
});

export const rWorkflowsManageWorkflowRunSchema45Schema = z.union([
  rWorkflowsManageWorkflowRunSchema46Schema,
  rWorkflowsManageWorkflowRunSchema67Schema,
  rWorkflowsManageWorkflowRunSchema78Schema,
]);

export const rWorkflowsManageWorkflowRunSchema23Schema = z.strictObject({
  workflowType: rWorkflowsManageWorkflowRunSchema24Schema,
  window: rWorkflowsManageWorkflowRunSchema6Schema,
  executionDate: rWorkflowsManageWorkflowRunSchema25Schema.optional(),
  lecaiWindow: rWorkflowsManageWorkflowRunSchema26Schema.optional(),
  weekStart: rWorkflowsManageWorkflowRunSchema27Schema.optional(),
  refreshId: rWorkflowsManageWorkflowRunSchema28Schema.optional(),
  integrationVersion: rWorkflowsManageWorkflowRunSchema29Schema,
  configurationVersion: rWorkflowsManageWorkflowRunSchema29Schema,
  workflowPackageVersion: rWorkflowsManageWorkflowRunSchema30Schema,
  integration: rWorkflowsManageWorkflowRunSchema31Schema,
  configuration: rWorkflowsManageWorkflowRunSchema45Schema,
});

export const rWorkflowsManageWorkflowRunSchema85Schema = z.enum([
  "preparing",
  "collecting",
  "validating",
  "processing",
  "delivering",
  "verifying",
  "cleaning",
  "finished",
]);

export const rWorkflowsManageWorkflowRunSchema86Schema = z.enum([
  "running",
  "succeeded",
  "partial",
  "needs_attention",
  "failed",
  "unknown",
]);

export const rWorkflowsManageWorkflowRunSchema89Schema = z.enum([
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
  "item_sales",
  "coupon_redemptions",
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
  "coupon_redemptions_partial",
]);

export const rWorkflowsManageWorkflowRunSchema90Schema = z.enum([
  "observed_zero",
  "no_source",
  "unreadable",
  "incomplete",
  "confirmed",
]);

export const rWorkflowsManageWorkflowRunSchema91Schema =
  rWorkflowsManageWorkflowRunSchema1Schema;

export const rWorkflowsManageWorkflowRunSchema92Schema = z.strictObject({
  version: z.literal(1),
  rowCount: z.literal(0),
  complete: z.literal(true),
  accountRef: rWorkflowsManageWorkflowRunSchema36Schema,
  sourceStoreName: rWorkflowsManageWorkflowRunSchema36Schema,
  filters: z.enum(["all_items_sales_and_returns_unsplit", "all_coupon_events"]),
  observedAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)))$",
      ),
    ),
  confirmConflictHash: rWorkflowsManageWorkflowRunSchema1Schema.optional(),
});

export const rWorkflowsManageWorkflowRunSchema93Schema = z.strictObject({
  source: z.number().int().max(100000).gt(0),
  confirmed: z.number().int().min(0).max(9007199254740991),
  skipped: z.number().int().min(0).max(9007199254740991),
  pending: z.number().int().min(0).max(9007199254740991),
});

export const rWorkflowsManageWorkflowRunSchema88Schema = z.strictObject({
  dataset: rWorkflowsManageWorkflowRunSchema89Schema,
  storeName: rWorkflowsManageWorkflowRunSchema36Schema,
  date: rWorkflowsManageWorkflowRunSchema7Schema,
  status: rWorkflowsManageWorkflowRunSchema90Schema,
  evidenceHash: rWorkflowsManageWorkflowRunSchema91Schema.optional(),
  zeroSource: rWorkflowsManageWorkflowRunSchema92Schema.optional(),
  receiptCounts: rWorkflowsManageWorkflowRunSchema93Schema.optional(),
});

export const rWorkflowsManageWorkflowRunSchema87Schema = z
  .array(rWorkflowsManageWorkflowRunSchema88Schema)
  .max(100);

export const rWorkflowsManageWorkflowRunSchema95Schema = z.strictObject({
  code: z.enum([
    "WORKFLOW_CONFIGURATION_REQUIRED",
    "WORKFLOW_VERSION_INCOMPATIBLE",
    "WORKFLOW_SOURCE_MAPPING_CONFLICT",
    "WORKFLOW_ADMIN_REQUIRED",
    "WORKFLOW_PERMISSION_DENIED",
    "WORKFLOW_INSTALLATION_MISMATCH",
    "WORKFLOW_BUSY",
    "WORKFLOW_CONTROL_REVOKED",
    "WORKFLOW_ACTION_UNKNOWN",
    "WORKFLOW_VERSION_CONFLICT",
    "ORDER_SCOPE_CONFLICT",
    "ORDER_SCOPE_REQUIRED",
    "WORKFLOW_SOURCE_UNAVAILABLE",
  ]),
  actionId: rWorkflowsManageWorkflowRunSchema0Schema.optional(),
  nextStep: z.string().max(2000),
});

export const rWorkflowsManageWorkflowRunSchema94Schema = z
  .array(rWorkflowsManageWorkflowRunSchema95Schema)
  .max(100);

export const rWorkflowsManageWorkflowRunSchema96Schema = z.enum([
  "pending",
  "confirmed_files_cleaned",
  "retained",
  "blocked",
]);

export const rWorkflowsManageWorkflowRunSchema84Schema = z.union([
  z.strictObject({
    phase: rWorkflowsManageWorkflowRunSchema85Schema,
    status: rWorkflowsManageWorkflowRunSchema86Schema,
    observations: rWorkflowsManageWorkflowRunSchema87Schema,
    unresolved: rWorkflowsManageWorkflowRunSchema94Schema,
    cleanup: rWorkflowsManageWorkflowRunSchema96Schema,
  }),
  z.null(),
]);

export const rWorkflowsManageWorkflowRunSchema97Schema = z.strictObject({
  summaryHash: rWorkflowsManageWorkflowRunSchema1Schema,
  offset: z.number().int().min(0).lt(204800),
  totalItems: z.number().int().max(204800).gt(0),
  nextOffset: z.union([z.number().int().gt(0).lt(204800), z.null()]),
});

export const rWorkflowsManageWorkflowRunSchema99Schema = z.strictObject({
  chatId: z.string().min(1).max(256),
  chatType: z.enum(["group", "single"]),
  part: z.enum(["message", "attachment"]),
  state: z.enum(["pending", "confirmed", "failed", "unknown", "blocked"]),
  reason: z.string().max(2000).optional(),
  actionId: rWorkflowsManageWorkflowRunSchema0Schema.optional(),
});

export const rWorkflowsManageWorkflowRunSchema98Schema = z.strictObject({
  state: z.enum([
    "pending",
    "accepted",
    "confirmed",
    "partial",
    "unknown",
    "blocked",
  ]),
  artifactHash: rWorkflowsManageWorkflowRunSchema1Schema.optional(),
  parts: z.array(rWorkflowsManageWorkflowRunSchema99Schema).max(100),
});

export const rWorkflowsManageWorkflowRunSchema100Schema = z.union([
  rWorkflowsManageWorkflowRunSchema8Schema,
  z.null(),
]);

export const rWorkflowsManageWorkflowRunSchema101Schema = z.string();

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema0Schema = z
  .number()
  .int()
  .min(0)
  .max(4294967295);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema1Schema =
  z.literal(1);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema2Schema =
  z.literal("Asia/Shanghai");

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema = z
  .string()
  .min(1)
  .max(255);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema4Schema =
  z.strictObject({
    product: z.enum(["meituan_erp", "meituan_reviews"]),
    accountRef: bWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema,
    displayName: bWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema,
    sourceEnterpriseName:
      bWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema,
    sourceGroupName:
      bWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema.optional(),
  });

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema3Schema = z
  .array(bWorkflowsPrepareEnterpriseWorkflowChangeSchema4Schema)
  .max(100);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema9Schema = z.enum([
  "meituan_erp",
  "meituan_reviews",
]);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema10Schema = z.enum([
  "erp",
  "meituan",
  "dianping",
]);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema11Schema =
  bWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema;

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema8Schema =
  z.strictObject({
    product: bWorkflowsPrepareEnterpriseWorkflowChangeSchema9Schema,
    channel: bWorkflowsPrepareEnterpriseWorkflowChangeSchema10Schema,
    accountRef: bWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema,
    sourceStoreId:
      bWorkflowsPrepareEnterpriseWorkflowChangeSchema11Schema.optional(),
    sourceStoreName: bWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema,
  });

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema7Schema =
  z.strictObject({
    source: bWorkflowsPrepareEnterpriseWorkflowChangeSchema8Schema,
    storeName: bWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema,
  });

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema6Schema = z
  .array(bWorkflowsPrepareEnterpriseWorkflowChangeSchema7Schema)
  .max(2000);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema13Schema =
  z.strictObject({
    source: bWorkflowsPrepareEnterpriseWorkflowChangeSchema8Schema,
    reason: z.string().min(1).max(2000),
  });

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema12Schema = z
  .array(bWorkflowsPrepareEnterpriseWorkflowChangeSchema13Schema)
  .max(2000);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema15Schema =
  z.literal(1);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema16Schema = z
  .array(bWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema)
  .min(1)
  .max(2000);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema17Schema =
  z.literal("action_required");

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema18Schema = z
  .string()
  .min(1)
  .max(128);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema19Schema = z
  .string()
  .min(1)
  .max(128);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema20Schema = z
  .string()
  .min(1)
  .max(255);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema23Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema24Schema = z
  .string()
  .min(1)
  .max(1024);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema25Schema = z
  .string()
  .min(1)
  .max(128);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema26Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema22Schema =
  z.strictObject({
    storeId: bWorkflowsPrepareEnterpriseWorkflowChangeSchema23Schema,
    storeName: z.string().min(1).max(255),
    paths: z
      .array(bWorkflowsPrepareEnterpriseWorkflowChangeSchema24Schema)
      .min(1)
      .max(100),
    orgCodes: z
      .array(bWorkflowsPrepareEnterpriseWorkflowChangeSchema25Schema)
      .min(1)
      .max(100)
      .optional(),
    fromDay: bWorkflowsPrepareEnterpriseWorkflowChangeSchema26Schema,
    untilDay:
      bWorkflowsPrepareEnterpriseWorkflowChangeSchema26Schema.optional(),
  });

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema21Schema = z
  .array(bWorkflowsPrepareEnterpriseWorkflowChangeSchema22Schema)
  .max(1000);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema28Schema =
  z.strictObject({
    path: bWorkflowsPrepareEnterpriseWorkflowChangeSchema24Schema,
    departmentId: bWorkflowsPrepareEnterpriseWorkflowChangeSchema23Schema,
  });

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema27Schema = z
  .array(bWorkflowsPrepareEnterpriseWorkflowChangeSchema28Schema)
  .max(2000);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema29Schema =
  z.boolean();

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema31Schema = z
  .string()
  .min(1)
  .max(64)
  .regex(new RegExp("^[A-Za-z0-9_-]+$"));

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema30Schema =
  bWorkflowsPrepareEnterpriseWorkflowChangeSchema31Schema;

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema34Schema = z
  .string()
  .regex(new RegExp("^[A-Za-z0-9._:@-]{1,128}$"));

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema33Schema =
  z.strictObject({
    chatId: bWorkflowsPrepareEnterpriseWorkflowChangeSchema34Schema,
    chatType: z.enum(["single", "group"]),
  });

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema32Schema = z
  .array(bWorkflowsPrepareEnterpriseWorkflowChangeSchema33Schema)
  .max(20);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema35Schema = z.enum([
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
  "item_sales",
  "coupon_redemptions",
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
]);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema14Schema =
  z.strictObject({
    schemaVersion: bWorkflowsPrepareEnterpriseWorkflowChangeSchema15Schema,
    storeNames: bWorkflowsPrepareEnterpriseWorkflowChangeSchema16Schema,
    notificationPolicy: bWorkflowsPrepareEnterpriseWorkflowChangeSchema17Schema,
    type: z.literal("meituan-daily-ingestion"),
    lecai: z
      .strictObject({
        companyRef: bWorkflowsPrepareEnterpriseWorkflowChangeSchema18Schema,
        accountRef:
          bWorkflowsPrepareEnterpriseWorkflowChangeSchema19Schema.optional(),
        companyName:
          bWorkflowsPrepareEnterpriseWorkflowChangeSchema20Schema.optional(),
        stores: bWorkflowsPrepareEnterpriseWorkflowChangeSchema21Schema,
        departments: bWorkflowsPrepareEnterpriseWorkflowChangeSchema27Schema,
      })
      .optional(),
    wecomNotification: z
      .strictObject({
        enabled: bWorkflowsPrepareEnterpriseWorkflowChangeSchema29Schema,
        botId:
          bWorkflowsPrepareEnterpriseWorkflowChangeSchema30Schema.optional(),
        targets: bWorkflowsPrepareEnterpriseWorkflowChangeSchema32Schema,
      })
      .optional(),
    menuVersion: z.literal(1).optional(),
    hqAccountRef:
      bWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema.optional(),
    datasets: z
      .array(bWorkflowsPrepareEnterpriseWorkflowChangeSchema35Schema)
      .min(1)
      .max(12),
    orderScope: z.literal("settled_only"),
    cleanupPolicy: z.literal("confirmed_files_only"),
  });

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema37Schema =
  z.strictObject({
    source: bWorkflowsPrepareEnterpriseWorkflowChangeSchema8Schema,
    feedbackId: bWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema,
    reason: z.string().min(1).max(2000),
    purpose: z.literal("exclude_source_record"),
  });

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema38Schema = z.enum([
  "meituan",
  "dianping",
]);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema40Schema =
  z.boolean();

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema42Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema41Schema = z
  .array(bWorkflowsPrepareEnterpriseWorkflowChangeSchema42Schema)
  .max(20);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema43Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema39Schema =
  z.strictObject({
    enabled: bWorkflowsPrepareEnterpriseWorkflowChangeSchema40Schema,
    recipients: bWorkflowsPrepareEnterpriseWorkflowChangeSchema41Schema,
    allowedSender:
      bWorkflowsPrepareEnterpriseWorkflowChangeSchema43Schema.optional(),
  });

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema44Schema =
  z.boolean();

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema46Schema =
  z.strictObject({
    storeNames: bWorkflowsPrepareEnterpriseWorkflowChangeSchema16Schema,
    botId: bWorkflowsPrepareEnterpriseWorkflowChangeSchema31Schema,
    targets: bWorkflowsPrepareEnterpriseWorkflowChangeSchema32Schema,
  });

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema45Schema = z
  .array(bWorkflowsPrepareEnterpriseWorkflowChangeSchema46Schema)
  .max(100);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema36Schema =
  z.strictObject({
    schemaVersion: bWorkflowsPrepareEnterpriseWorkflowChangeSchema15Schema,
    storeNames: bWorkflowsPrepareEnterpriseWorkflowChangeSchema16Schema,
    notificationPolicy: bWorkflowsPrepareEnterpriseWorkflowChangeSchema17Schema,
    type: z.literal("meituan-review-operations"),
    executionPolicy: z.strictObject({
      id: z.literal("verified-review-operations"),
      version: z.literal(1),
    }),
    ignoredReviewIdentities: z
      .array(bWorkflowsPrepareEnterpriseWorkflowChangeSchema37Schema)
      .max(2000),
    channels: z
      .array(bWorkflowsPrepareEnterpriseWorkflowChangeSchema38Schema)
      .min(1)
      .max(2),
    publication: z.strictObject({
      enabled: z.boolean(),
      storeNames: z
        .array(bWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema)
        .max(2000),
    }),
    brandFacts: z.string().max(20000),
    tone: z.string().max(2000),
    draftNotification: bWorkflowsPrepareEnterpriseWorkflowChangeSchema39Schema,
    wecomNotification: z
      .strictObject({
        enabled: bWorkflowsPrepareEnterpriseWorkflowChangeSchema44Schema,
        rules: bWorkflowsPrepareEnterpriseWorkflowChangeSchema45Schema,
      })
      .optional(),
    cleanupPolicy: z.literal("complete_run_only"),
  });

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema48Schema =
  z.strictObject({
    name: bWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema,
    storeNames: bWorkflowsPrepareEnterpriseWorkflowChangeSchema16Schema,
  });

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema49Schema =
  z.boolean();

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema50Schema =
  bWorkflowsPrepareEnterpriseWorkflowChangeSchema34Schema;

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema51Schema = z.enum([
  "host",
  "server",
]);

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema52Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bWorkflowsPrepareEnterpriseWorkflowChangeSchema47Schema =
  z.strictObject({
    schemaVersion: bWorkflowsPrepareEnterpriseWorkflowChangeSchema15Schema,
    storeNames: bWorkflowsPrepareEnterpriseWorkflowChangeSchema16Schema,
    notificationPolicy: bWorkflowsPrepareEnterpriseWorkflowChangeSchema17Schema,
    type: z.literal("weekly-business-report"),
    groups: z
      .array(bWorkflowsPrepareEnterpriseWorkflowChangeSchema48Schema)
      .max(100),
    delivery: bWorkflowsPrepareEnterpriseWorkflowChangeSchema39Schema,
    wecomDelivery: z
      .strictObject({
        enabled: bWorkflowsPrepareEnterpriseWorkflowChangeSchema49Schema,
        botId:
          bWorkflowsPrepareEnterpriseWorkflowChangeSchema50Schema.optional(),
        mode: bWorkflowsPrepareEnterpriseWorkflowChangeSchema51Schema.optional(),
        effectiveFrom:
          bWorkflowsPrepareEnterpriseWorkflowChangeSchema52Schema.optional(),
        targets: bWorkflowsPrepareEnterpriseWorkflowChangeSchema32Schema,
      })
      .optional(),
    cleanupPolicy: z.literal("retain_final_report"),
  });

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema0Schema = z
  .number()
  .int()
  .min(0)
  .max(4294967295);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema1Schema =
  z.literal(1);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema2Schema =
  z.literal("Asia/Shanghai");

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema4Schema =
  z.strictObject({
    product: z.enum(["meituan_erp", "meituan_reviews"]),
    accountRef: rWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema,
    displayName: rWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema,
    sourceEnterpriseName:
      rWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema,
    sourceGroupName:
      rWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema.optional(),
  });

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema3Schema = z
  .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema4Schema)
  .max(100);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema9Schema = z.enum([
  "meituan_erp",
  "meituan_reviews",
]);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema10Schema = z.enum([
  "erp",
  "meituan",
  "dianping",
]);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema11Schema =
  rWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema;

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema8Schema =
  z.strictObject({
    product: rWorkflowsPrepareEnterpriseWorkflowChangeSchema9Schema,
    channel: rWorkflowsPrepareEnterpriseWorkflowChangeSchema10Schema,
    accountRef: rWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema,
    sourceStoreId:
      rWorkflowsPrepareEnterpriseWorkflowChangeSchema11Schema.optional(),
    sourceStoreName: rWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema,
  });

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema7Schema =
  z.strictObject({
    source: rWorkflowsPrepareEnterpriseWorkflowChangeSchema8Schema,
    storeName: rWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema,
  });

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema6Schema = z
  .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema7Schema)
  .max(2000);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema13Schema =
  z.strictObject({
    source: rWorkflowsPrepareEnterpriseWorkflowChangeSchema8Schema,
    reason: z.string().min(1).max(2000),
  });

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema12Schema = z
  .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema13Schema)
  .max(2000);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema15Schema =
  z.literal(1);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema16Schema = z
  .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema)
  .min(1)
  .max(2000);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema17Schema =
  z.literal("action_required");

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema18Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema19Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema20Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema23Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema24Schema = z
  .string()
  .min(1)
  .max(1024);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema25Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema26Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema22Schema =
  z.strictObject({
    storeId: rWorkflowsPrepareEnterpriseWorkflowChangeSchema23Schema,
    storeName: z.string().min(1).max(255),
    paths: z
      .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema24Schema)
      .min(1)
      .max(100),
    orgCodes: z
      .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema25Schema)
      .min(1)
      .max(100)
      .optional(),
    fromDay: rWorkflowsPrepareEnterpriseWorkflowChangeSchema26Schema,
    untilDay:
      rWorkflowsPrepareEnterpriseWorkflowChangeSchema26Schema.optional(),
  });

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema21Schema = z
  .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema22Schema)
  .max(1000);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema28Schema =
  z.strictObject({
    path: rWorkflowsPrepareEnterpriseWorkflowChangeSchema24Schema,
    departmentId: rWorkflowsPrepareEnterpriseWorkflowChangeSchema23Schema,
  });

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema27Schema = z
  .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema28Schema)
  .max(2000);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema29Schema =
  z.boolean();

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema31Schema = z
  .string()
  .min(1)
  .max(64)
  .regex(new RegExp("^[A-Za-z0-9_-]+$"));

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema30Schema =
  rWorkflowsPrepareEnterpriseWorkflowChangeSchema31Schema;

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema34Schema = z
  .string()
  .regex(new RegExp("^[A-Za-z0-9._:@-]{1,128}$"));

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema35Schema = z.enum([
  "single",
  "group",
]);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema33Schema =
  z.strictObject({
    chatId: rWorkflowsPrepareEnterpriseWorkflowChangeSchema34Schema,
    chatType: rWorkflowsPrepareEnterpriseWorkflowChangeSchema35Schema,
  });

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema32Schema = z
  .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema33Schema)
  .max(20);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema36Schema = z.enum([
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
  "item_sales",
  "coupon_redemptions",
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
]);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema14Schema =
  z.strictObject({
    schemaVersion: rWorkflowsPrepareEnterpriseWorkflowChangeSchema15Schema,
    storeNames: rWorkflowsPrepareEnterpriseWorkflowChangeSchema16Schema,
    notificationPolicy: rWorkflowsPrepareEnterpriseWorkflowChangeSchema17Schema,
    type: z.literal("meituan-daily-ingestion"),
    lecai: z
      .strictObject({
        companyRef: rWorkflowsPrepareEnterpriseWorkflowChangeSchema18Schema,
        accountRef:
          rWorkflowsPrepareEnterpriseWorkflowChangeSchema19Schema.optional(),
        companyName:
          rWorkflowsPrepareEnterpriseWorkflowChangeSchema20Schema.optional(),
        stores: rWorkflowsPrepareEnterpriseWorkflowChangeSchema21Schema,
        departments: rWorkflowsPrepareEnterpriseWorkflowChangeSchema27Schema,
      })
      .optional(),
    wecomNotification: z
      .strictObject({
        enabled: rWorkflowsPrepareEnterpriseWorkflowChangeSchema29Schema,
        botId:
          rWorkflowsPrepareEnterpriseWorkflowChangeSchema30Schema.optional(),
        targets: rWorkflowsPrepareEnterpriseWorkflowChangeSchema32Schema,
      })
      .optional(),
    menuVersion: z.literal(1).optional(),
    hqAccountRef:
      rWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema.optional(),
    datasets: z
      .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema36Schema)
      .min(1)
      .max(12),
    orderScope: z.literal("settled_only"),
    cleanupPolicy: z.literal("confirmed_files_only"),
  });

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema38Schema =
  z.strictObject({
    source: rWorkflowsPrepareEnterpriseWorkflowChangeSchema8Schema,
    feedbackId: rWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema,
    reason: z.string().min(1).max(2000),
    purpose: z.literal("exclude_source_record"),
  });

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema39Schema = z.enum([
  "meituan",
  "dianping",
]);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema41Schema =
  z.boolean();

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema43Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema42Schema = z
  .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema43Schema)
  .max(20);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema44Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema40Schema =
  z.strictObject({
    enabled: rWorkflowsPrepareEnterpriseWorkflowChangeSchema41Schema,
    recipients: rWorkflowsPrepareEnterpriseWorkflowChangeSchema42Schema,
    allowedSender:
      rWorkflowsPrepareEnterpriseWorkflowChangeSchema44Schema.optional(),
  });

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema45Schema =
  z.boolean();

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema47Schema =
  z.strictObject({
    storeNames: rWorkflowsPrepareEnterpriseWorkflowChangeSchema16Schema,
    botId: rWorkflowsPrepareEnterpriseWorkflowChangeSchema31Schema,
    targets: rWorkflowsPrepareEnterpriseWorkflowChangeSchema32Schema,
  });

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema46Schema = z
  .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema47Schema)
  .max(100);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema37Schema =
  z.strictObject({
    schemaVersion: rWorkflowsPrepareEnterpriseWorkflowChangeSchema15Schema,
    storeNames: rWorkflowsPrepareEnterpriseWorkflowChangeSchema16Schema,
    notificationPolicy: rWorkflowsPrepareEnterpriseWorkflowChangeSchema17Schema,
    type: z.literal("meituan-review-operations"),
    executionPolicy: z.strictObject({
      id: z.literal("verified-review-operations"),
      version: z.literal(1),
    }),
    ignoredReviewIdentities: z
      .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema38Schema)
      .max(2000),
    channels: z
      .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema39Schema)
      .min(1)
      .max(2),
    publication: z.strictObject({
      enabled: z.boolean(),
      storeNames: z
        .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema)
        .max(2000),
    }),
    brandFacts: z.string().max(20000),
    tone: z.string().max(2000),
    draftNotification: rWorkflowsPrepareEnterpriseWorkflowChangeSchema40Schema,
    wecomNotification: z
      .strictObject({
        enabled: rWorkflowsPrepareEnterpriseWorkflowChangeSchema45Schema,
        rules: rWorkflowsPrepareEnterpriseWorkflowChangeSchema46Schema,
      })
      .optional(),
    cleanupPolicy: z.literal("complete_run_only"),
  });

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema49Schema =
  z.strictObject({
    name: rWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema,
    storeNames: rWorkflowsPrepareEnterpriseWorkflowChangeSchema16Schema,
  });

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema51Schema =
  z.boolean();

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema52Schema =
  rWorkflowsPrepareEnterpriseWorkflowChangeSchema34Schema;

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema53Schema = z.enum([
  "host",
  "server",
]);

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema54Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema50Schema =
  z.strictObject({
    enabled: rWorkflowsPrepareEnterpriseWorkflowChangeSchema51Schema,
    botId: rWorkflowsPrepareEnterpriseWorkflowChangeSchema52Schema.optional(),
    mode: rWorkflowsPrepareEnterpriseWorkflowChangeSchema53Schema.optional(),
    effectiveFrom:
      rWorkflowsPrepareEnterpriseWorkflowChangeSchema54Schema.optional(),
    targets: rWorkflowsPrepareEnterpriseWorkflowChangeSchema32Schema,
  });

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema48Schema =
  z.strictObject({
    schemaVersion: rWorkflowsPrepareEnterpriseWorkflowChangeSchema15Schema,
    storeNames: rWorkflowsPrepareEnterpriseWorkflowChangeSchema16Schema,
    notificationPolicy: rWorkflowsPrepareEnterpriseWorkflowChangeSchema17Schema,
    type: z.literal("weekly-business-report"),
    groups: z
      .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema49Schema)
      .max(100),
    delivery: rWorkflowsPrepareEnterpriseWorkflowChangeSchema40Schema,
    wecomDelivery:
      rWorkflowsPrepareEnterpriseWorkflowChangeSchema50Schema.optional(),
    cleanupPolicy: z.literal("retain_final_report"),
  });

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema56Schema =
  rWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema;

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema57Schema =
  z.strictObject({
    chatId: rWorkflowsPrepareEnterpriseWorkflowChangeSchema34Schema,
    chatType: rWorkflowsPrepareEnterpriseWorkflowChangeSchema35Schema,
    displayName: rWorkflowsPrepareEnterpriseWorkflowChangeSchema56Schema,
  });

export const rWorkflowsPrepareEnterpriseWorkflowChangeSchema55Schema =
  z.strictObject({
    botId: rWorkflowsPrepareEnterpriseWorkflowChangeSchema34Schema,
    displayName: rWorkflowsPrepareEnterpriseWorkflowChangeSchema56Schema,
    targets: z
      .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema57Schema)
      .max(200),
  });

export const bWorkflowsRecordWorkflowActionSchema0Schema = z
  .string()
  .min(1)
  .max(64)
  .regex(new RegExp("^[A-Za-z0-9_-]+$"));

export const bWorkflowsRecordWorkflowActionSchema1Schema = z
  .number()
  .int()
  .min(0)
  .max(4294967295);

export const bWorkflowsRecordWorkflowActionSchema5Schema = z
  .string()
  .min(1)
  .max(255);

export const bWorkflowsRecordWorkflowActionSchema4Schema = z
  .array(bWorkflowsRecordWorkflowActionSchema5Schema)
  .min(1)
  .max(2000);

export const bWorkflowsRecordWorkflowActionSchema7Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bWorkflowsRecordWorkflowActionSchema6Schema = z.strictObject({
  startDate: bWorkflowsRecordWorkflowActionSchema7Schema,
  endDate: bWorkflowsRecordWorkflowActionSchema7Schema,
});

export const bWorkflowsRecordWorkflowActionSchema8Schema = z
  .string()
  .regex(new RegExp("^[a-f0-9]{64}$"));

export const bWorkflowsRecordWorkflowActionSchema9Schema = z
  .array(bWorkflowsRecordWorkflowActionSchema5Schema)
  .max(2000);

export const bWorkflowsRecordWorkflowActionSchema10Schema = z.literal("upload");

export const bWorkflowsRecordWorkflowActionSchema11Schema = z.enum([
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
  "item_sales",
  "coupon_redemptions",
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
  "coupon_redemptions_partial",
]);

export const bWorkflowsRecordWorkflowActionSchema12Schema =
  bWorkflowsRecordWorkflowActionSchema5Schema;

export const bWorkflowsRecordWorkflowActionSchema13Schema =
  bWorkflowsRecordWorkflowActionSchema7Schema;

export const bWorkflowsRecordWorkflowActionSchema14Schema =
  bWorkflowsRecordWorkflowActionSchema0Schema;

export const bWorkflowsRecordWorkflowActionSchema15Schema =
  z.literal("settled_only");

export const bWorkflowsRecordWorkflowActionSchema17Schema = z.enum([
  "meituan_erp",
  "meituan_reviews",
]);

export const bWorkflowsRecordWorkflowActionSchema18Schema = z.enum([
  "erp",
  "meituan",
  "dianping",
]);

export const bWorkflowsRecordWorkflowActionSchema19Schema =
  bWorkflowsRecordWorkflowActionSchema5Schema;

export const bWorkflowsRecordWorkflowActionSchema16Schema = z.strictObject({
  product: bWorkflowsRecordWorkflowActionSchema17Schema,
  channel: bWorkflowsRecordWorkflowActionSchema18Schema,
  accountRef: bWorkflowsRecordWorkflowActionSchema5Schema,
  sourceStoreId: bWorkflowsRecordWorkflowActionSchema19Schema.optional(),
  sourceStoreName: bWorkflowsRecordWorkflowActionSchema5Schema,
});

export const bWorkflowsRecordWorkflowActionSchema20Schema = z.literal("email");

export const bWorkflowsRecordWorkflowActionSchema21Schema = z.enum([
  "review_drafts",
  "weekly_report",
  "exception",
]);

export const bWorkflowsRecordWorkflowActionSchema23Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const bWorkflowsRecordWorkflowActionSchema22Schema = z
  .array(bWorkflowsRecordWorkflowActionSchema23Schema)
  .max(20);

export const bWorkflowsRecordWorkflowActionSchema24Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const bWorkflowsRecordWorkflowActionSchema26Schema = z.strictObject({
  source: bWorkflowsRecordWorkflowActionSchema16Schema,
  feedbackId: bWorkflowsRecordWorkflowActionSchema5Schema,
  recipient: z
    .string()
    .max(254)
    .regex(
      new RegExp(
        "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
      ),
    ),
});

export const bWorkflowsRecordWorkflowActionSchema25Schema = z
  .array(bWorkflowsRecordWorkflowActionSchema26Schema)
  .max(100);

export const bWorkflowsRecordWorkflowActionSchema27Schema = z
  .string()
  .regex(new RegExp("^[A-Za-z0-9._:@-]{1,128}$"));

export const bWorkflowsRecordWorkflowActionSchema3Schema = z.union([
  z.strictObject({
    storeNames: bWorkflowsRecordWorkflowActionSchema4Schema,
    window: bWorkflowsRecordWorkflowActionSchema6Schema,
    kind: z.literal("attendance"),
    companyRef: z.string().min(1).max(128),
    sourceHash: bWorkflowsRecordWorkflowActionSchema8Schema,
  }),
  z.strictObject({
    storeNames: bWorkflowsRecordWorkflowActionSchema9Schema,
    window: bWorkflowsRecordWorkflowActionSchema6Schema,
    kind: bWorkflowsRecordWorkflowActionSchema10Schema,
    dataset: bWorkflowsRecordWorkflowActionSchema11Schema,
    accountRef: bWorkflowsRecordWorkflowActionSchema12Schema.optional(),
    weekStart: bWorkflowsRecordWorkflowActionSchema13Schema.optional(),
    refreshId: bWorkflowsRecordWorkflowActionSchema14Schema.optional(),
    orderScope: bWorkflowsRecordWorkflowActionSchema15Schema.optional(),
    sourceHash: bWorkflowsRecordWorkflowActionSchema8Schema,
    metadataHash: bWorkflowsRecordWorkflowActionSchema8Schema,
  }),
  z.strictObject({
    storeNames: bWorkflowsRecordWorkflowActionSchema4Schema,
    window: bWorkflowsRecordWorkflowActionSchema6Schema,
    kind: z.literal("download"),
    dataset: z.enum([
      "business",
      "dishes",
      "in_store_orders",
      "takeaway_orders",
    ]),
    manifestHash: bWorkflowsRecordWorkflowActionSchema8Schema.optional(),
  }),
  z.strictObject({
    storeNames: bWorkflowsRecordWorkflowActionSchema4Schema,
    window: bWorkflowsRecordWorkflowActionSchema6Schema,
    kind: z.literal("review_sync"),
    source: bWorkflowsRecordWorkflowActionSchema16Schema,
    observedFactsHash: bWorkflowsRecordWorkflowActionSchema8Schema,
  }),
  z.strictObject({
    kind: z.literal("review_publish"),
    storeName: bWorkflowsRecordWorkflowActionSchema5Schema,
    source: bWorkflowsRecordWorkflowActionSchema16Schema,
    feedbackId: bWorkflowsRecordWorkflowActionSchema5Schema,
    purpose: z.literal("customer_reply"),
  }),
  z.strictObject({
    storeNames: bWorkflowsRecordWorkflowActionSchema4Schema,
    window: bWorkflowsRecordWorkflowActionSchema6Schema,
    kind: bWorkflowsRecordWorkflowActionSchema20Schema,
    purpose: bWorkflowsRecordWorkflowActionSchema21Schema,
    recipients: bWorkflowsRecordWorkflowActionSchema22Schema,
    sender: bWorkflowsRecordWorkflowActionSchema24Schema,
    deliveryVersion: bWorkflowsRecordWorkflowActionSchema1Schema,
    reviewIdentities: bWorkflowsRecordWorkflowActionSchema25Schema.optional(),
  }),
  z.strictObject({
    storeNames: bWorkflowsRecordWorkflowActionSchema4Schema,
    window: bWorkflowsRecordWorkflowActionSchema6Schema,
    kind: z.literal("wecom"),
    botId: bWorkflowsRecordWorkflowActionSchema27Schema,
    target: z.strictObject({
      chatId: bWorkflowsRecordWorkflowActionSchema27Schema,
      chatType: z.enum(["single", "group"]),
    }),
    part: z.enum(["message", "attachment"]),
    deliveryVersion: bWorkflowsRecordWorkflowActionSchema1Schema,
  }),
]);

export const bWorkflowsRecordWorkflowActionSchema28Schema =
  bWorkflowsRecordWorkflowActionSchema8Schema;

export const bWorkflowsRecordWorkflowActionSchema29Schema =
  bWorkflowsRecordWorkflowActionSchema0Schema;

export const bWorkflowsRecordWorkflowActionSchema2Schema = z.strictObject({
  actionId: bWorkflowsRecordWorkflowActionSchema0Schema,
  identity: bWorkflowsRecordWorkflowActionSchema3Schema,
  artifactHash: bWorkflowsRecordWorkflowActionSchema28Schema.optional(),
  correlationMarker: bWorkflowsRecordWorkflowActionSchema29Schema.optional(),
});

export const bWorkflowsRecordWorkflowActionSchema31Schema = z.enum([
  "confirmed",
  "failed",
  "unknown",
]);

export const bWorkflowsRecordWorkflowActionSchema32Schema = z.enum([
  "service_status",
  "launcher_transfer",
  "provider_readback",
  "wecom_send_ack",
  "smedc_readback",
  "manual_resolution",
  "request_rejected",
  "transport_unknown",
]);

export const bWorkflowsRecordWorkflowActionSchema33Schema =
  bWorkflowsRecordWorkflowActionSchema5Schema;

export const bWorkflowsRecordWorkflowActionSchema35Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bWorkflowsRecordWorkflowActionSchema36Schema = z
  .number()
  .int()
  .min(0)
  .max(9007199254740991);

export const bWorkflowsRecordWorkflowActionSchema37Schema = z.strictObject({
  storeId: bWorkflowsRecordWorkflowActionSchema35Schema,
  day: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    ),
  version: bWorkflowsRecordWorkflowActionSchema36Schema,
  changed: z.boolean(),
  rows: bWorkflowsRecordWorkflowActionSchema36Schema,
});

export const bWorkflowsRecordWorkflowActionSchema34Schema = z.strictObject({
  action: z.literal("import_external_attendance"),
  receiptId: bWorkflowsRecordWorkflowActionSchema35Schema,
  created: bWorkflowsRecordWorkflowActionSchema36Schema,
  linked: bWorkflowsRecordWorkflowActionSchema36Schema,
  pending: bWorkflowsRecordWorkflowActionSchema36Schema,
  days: z.array(bWorkflowsRecordWorkflowActionSchema37Schema).min(1).max(1000),
});

export const bWorkflowsRecordWorkflowActionSchema38Schema =
  bWorkflowsRecordWorkflowActionSchema5Schema;

export const bWorkflowsRecordWorkflowActionSchema39Schema =
  bWorkflowsRecordWorkflowActionSchema8Schema;

export const bWorkflowsRecordWorkflowActionSchema40Schema = z
  .string()
  .max(2000);

export const bWorkflowsRecordWorkflowActionSchema41Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const bWorkflowsRecordWorkflowActionSchema42Schema = z.strictObject({
  identityHash: bWorkflowsRecordWorkflowActionSchema8Schema,
  manifestHash: bWorkflowsRecordWorkflowActionSchema8Schema,
  resultHash: bWorkflowsRecordWorkflowActionSchema8Schema,
  launcherVersion: z.string().regex(new RegExp("^\\d+\\.\\d+\\.\\d+$")),
  verifiedAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
      ),
    ),
  partitionCount: z.number().int().min(0).max(100000),
  fileCount: z.number().int().min(0).max(100000),
  totalByteSize: z.string().regex(new RegExp("^\\d{1,20}$")),
  totalRowCount: z.string().regex(new RegExp("^\\d{1,20}$")),
  requestId: bWorkflowsRecordWorkflowActionSchema0Schema.optional(),
});

export const bWorkflowsRecordWorkflowActionSchema43Schema = z.strictObject({
  identityHash: bWorkflowsRecordWorkflowActionSchema8Schema,
  observedFactsHash: bWorkflowsRecordWorkflowActionSchema8Schema,
  resultHash: bWorkflowsRecordWorkflowActionSchema8Schema,
  recordIds: z
    .array(bWorkflowsRecordWorkflowActionSchema0Schema)
    .min(1)
    .max(1000),
  observedAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
      ),
    ),
  outcome: z.literal("matched"),
  reviewCount: z.number().int().max(1000).gt(0),
  matchedCount: z.number().int().max(1000).gt(0),
});

export const bWorkflowsRecordWorkflowActionSchema44Schema = z.strictObject({
  identityHash: bWorkflowsRecordWorkflowActionSchema8Schema,
  artifactHash: bWorkflowsRecordWorkflowActionSchema8Schema,
  correlationMarker: bWorkflowsRecordWorkflowActionSchema0Schema,
  acceptedAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
      ),
    ),
});

export const bWorkflowsRecordWorkflowActionSchema45Schema = z.strictObject({
  identityHash: bWorkflowsRecordWorkflowActionSchema8Schema,
  artifactHash: bWorkflowsRecordWorkflowActionSchema8Schema,
  correlationMarker: bWorkflowsRecordWorkflowActionSchema0Schema,
  providerReceiptId: bWorkflowsRecordWorkflowActionSchema5Schema,
  observedAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
      ),
    ),
  outcome: z.enum(["published", "sent", "not_executed"]),
});

export const bWorkflowsRecordWorkflowActionSchema30Schema = z.strictObject({
  actionId: bWorkflowsRecordWorkflowActionSchema0Schema,
  state: bWorkflowsRecordWorkflowActionSchema31Schema,
  evidence: bWorkflowsRecordWorkflowActionSchema32Schema,
  receiptId: bWorkflowsRecordWorkflowActionSchema33Schema.optional(),
  attendance: bWorkflowsRecordWorkflowActionSchema34Schema.optional(),
  jobId: bWorkflowsRecordWorkflowActionSchema38Schema.optional(),
  resultHash: bWorkflowsRecordWorkflowActionSchema39Schema.optional(),
  reason: bWorkflowsRecordWorkflowActionSchema40Schema.optional(),
  verifiedAt: bWorkflowsRecordWorkflowActionSchema41Schema,
  launcherTransfer: bWorkflowsRecordWorkflowActionSchema42Schema.optional(),
  smedcReadback: bWorkflowsRecordWorkflowActionSchema43Schema.optional(),
  wecomSendAck: bWorkflowsRecordWorkflowActionSchema44Schema.optional(),
  providerReadback: bWorkflowsRecordWorkflowActionSchema45Schema.optional(),
});

export const rWorkflowsRecordWorkflowActionSchema1Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsRecordWorkflowActionSchema0Schema = z
  .array(rWorkflowsRecordWorkflowActionSchema1Schema)
  .min(1)
  .max(2000);

export const rWorkflowsRecordWorkflowActionSchema3Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsRecordWorkflowActionSchema2Schema = z.strictObject({
  startDate: rWorkflowsRecordWorkflowActionSchema3Schema,
  endDate: rWorkflowsRecordWorkflowActionSchema3Schema,
});

export const rWorkflowsRecordWorkflowActionSchema4Schema = z
  .string()
  .regex(new RegExp("^[a-f0-9]{64}$"));

export const rWorkflowsRecordWorkflowActionSchema5Schema = z
  .array(rWorkflowsRecordWorkflowActionSchema1Schema)
  .max(2000);

export const rWorkflowsRecordWorkflowActionSchema6Schema = z.literal("upload");

export const rWorkflowsRecordWorkflowActionSchema7Schema = z.enum([
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
  "item_sales",
  "coupon_redemptions",
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
  "coupon_redemptions_partial",
]);

export const rWorkflowsRecordWorkflowActionSchema8Schema =
  rWorkflowsRecordWorkflowActionSchema1Schema;

export const rWorkflowsRecordWorkflowActionSchema9Schema =
  rWorkflowsRecordWorkflowActionSchema3Schema;

export const rWorkflowsRecordWorkflowActionSchema11Schema = z
  .string()
  .min(1)
  .max(64)
  .regex(new RegExp("^[A-Za-z0-9_-]+$"));

export const rWorkflowsRecordWorkflowActionSchema10Schema =
  rWorkflowsRecordWorkflowActionSchema11Schema;

export const rWorkflowsRecordWorkflowActionSchema12Schema =
  z.literal("settled_only");

export const rWorkflowsRecordWorkflowActionSchema14Schema = z.enum([
  "meituan_erp",
  "meituan_reviews",
]);

export const rWorkflowsRecordWorkflowActionSchema15Schema = z.enum([
  "erp",
  "meituan",
  "dianping",
]);

export const rWorkflowsRecordWorkflowActionSchema16Schema =
  rWorkflowsRecordWorkflowActionSchema1Schema;

export const rWorkflowsRecordWorkflowActionSchema13Schema = z.strictObject({
  product: rWorkflowsRecordWorkflowActionSchema14Schema,
  channel: rWorkflowsRecordWorkflowActionSchema15Schema,
  accountRef: rWorkflowsRecordWorkflowActionSchema1Schema,
  sourceStoreId: rWorkflowsRecordWorkflowActionSchema16Schema.optional(),
  sourceStoreName: rWorkflowsRecordWorkflowActionSchema1Schema,
});

export const rWorkflowsRecordWorkflowActionSchema17Schema = z.literal("email");

export const rWorkflowsRecordWorkflowActionSchema18Schema = z.enum([
  "review_drafts",
  "weekly_report",
  "exception",
]);

export const rWorkflowsRecordWorkflowActionSchema20Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const rWorkflowsRecordWorkflowActionSchema19Schema = z
  .array(rWorkflowsRecordWorkflowActionSchema20Schema)
  .max(20);

export const rWorkflowsRecordWorkflowActionSchema21Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const rWorkflowsRecordWorkflowActionSchema22Schema = z
  .number()
  .int()
  .min(0)
  .max(4294967295);

export const rWorkflowsRecordWorkflowActionSchema24Schema = z.strictObject({
  source: rWorkflowsRecordWorkflowActionSchema13Schema,
  feedbackId: rWorkflowsRecordWorkflowActionSchema1Schema,
  recipient: z
    .string()
    .max(254)
    .regex(
      new RegExp(
        "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
      ),
    ),
});

export const rWorkflowsRecordWorkflowActionSchema23Schema = z
  .array(rWorkflowsRecordWorkflowActionSchema24Schema)
  .max(100);

export const rWorkflowsRecordWorkflowActionSchema25Schema = z
  .string()
  .regex(new RegExp("^[A-Za-z0-9._:@-]{1,128}$"));

export const rWorkflowsRecordWorkflowActionSchema27Schema = z.enum([
  "confirmed",
  "failed",
  "unknown",
]);

export const rWorkflowsRecordWorkflowActionSchema28Schema = z.enum([
  "service_status",
  "launcher_transfer",
  "provider_readback",
  "wecom_send_ack",
  "smedc_readback",
  "manual_resolution",
  "request_rejected",
  "transport_unknown",
]);

export const rWorkflowsRecordWorkflowActionSchema29Schema =
  rWorkflowsRecordWorkflowActionSchema1Schema;

export const rWorkflowsRecordWorkflowActionSchema31Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rWorkflowsRecordWorkflowActionSchema32Schema = z
  .number()
  .int()
  .min(0)
  .max(9007199254740991);

export const rWorkflowsRecordWorkflowActionSchema33Schema = z.strictObject({
  storeId: rWorkflowsRecordWorkflowActionSchema31Schema,
  day: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    ),
  version: rWorkflowsRecordWorkflowActionSchema32Schema,
  changed: z.boolean(),
  rows: rWorkflowsRecordWorkflowActionSchema32Schema,
});

export const rWorkflowsRecordWorkflowActionSchema30Schema = z.strictObject({
  action: z.literal("import_external_attendance"),
  receiptId: rWorkflowsRecordWorkflowActionSchema31Schema,
  created: rWorkflowsRecordWorkflowActionSchema32Schema,
  linked: rWorkflowsRecordWorkflowActionSchema32Schema,
  pending: rWorkflowsRecordWorkflowActionSchema32Schema,
  days: z.array(rWorkflowsRecordWorkflowActionSchema33Schema).min(1).max(1000),
});

export const rWorkflowsRecordWorkflowActionSchema34Schema =
  rWorkflowsRecordWorkflowActionSchema1Schema;

export const rWorkflowsRecordWorkflowActionSchema35Schema =
  rWorkflowsRecordWorkflowActionSchema4Schema;

export const rWorkflowsRecordWorkflowActionSchema36Schema = z
  .string()
  .max(2000);

export const rWorkflowsRecordWorkflowActionSchema37Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const rWorkflowsRecordWorkflowActionSchema38Schema = z.strictObject({
  identityHash: rWorkflowsRecordWorkflowActionSchema4Schema,
  manifestHash: rWorkflowsRecordWorkflowActionSchema4Schema,
  resultHash: rWorkflowsRecordWorkflowActionSchema4Schema,
  launcherVersion: z.string().regex(new RegExp("^\\d+\\.\\d+\\.\\d+$")),
  verifiedAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
      ),
    ),
  partitionCount: z.number().int().min(0).max(100000),
  fileCount: z.number().int().min(0).max(100000),
  totalByteSize: z.string().regex(new RegExp("^\\d{1,20}$")),
  totalRowCount: z.string().regex(new RegExp("^\\d{1,20}$")),
  requestId: rWorkflowsRecordWorkflowActionSchema11Schema.optional(),
});

export const rWorkflowsRecordWorkflowActionSchema39Schema = z.strictObject({
  identityHash: rWorkflowsRecordWorkflowActionSchema4Schema,
  observedFactsHash: rWorkflowsRecordWorkflowActionSchema4Schema,
  resultHash: rWorkflowsRecordWorkflowActionSchema4Schema,
  recordIds: z
    .array(rWorkflowsRecordWorkflowActionSchema11Schema)
    .min(1)
    .max(1000),
  observedAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
      ),
    ),
  outcome: z.literal("matched"),
  reviewCount: z.number().int().max(1000).gt(0),
  matchedCount: z.number().int().max(1000).gt(0),
});

export const rWorkflowsRecordWorkflowActionSchema40Schema = z.strictObject({
  identityHash: rWorkflowsRecordWorkflowActionSchema4Schema,
  artifactHash: rWorkflowsRecordWorkflowActionSchema4Schema,
  correlationMarker: rWorkflowsRecordWorkflowActionSchema11Schema,
  acceptedAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
      ),
    ),
});

export const rWorkflowsRecordWorkflowActionSchema41Schema = z.strictObject({
  identityHash: rWorkflowsRecordWorkflowActionSchema4Schema,
  artifactHash: rWorkflowsRecordWorkflowActionSchema4Schema,
  correlationMarker: rWorkflowsRecordWorkflowActionSchema11Schema,
  providerReceiptId: rWorkflowsRecordWorkflowActionSchema1Schema,
  observedAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
      ),
    ),
  outcome: z.enum(["published", "sent", "not_executed"]),
});

export const rWorkflowsRecordWorkflowActionSchema26Schema = z.strictObject({
  actionId: rWorkflowsRecordWorkflowActionSchema11Schema,
  state: rWorkflowsRecordWorkflowActionSchema27Schema,
  evidence: rWorkflowsRecordWorkflowActionSchema28Schema,
  receiptId: rWorkflowsRecordWorkflowActionSchema29Schema.optional(),
  attendance: rWorkflowsRecordWorkflowActionSchema30Schema.optional(),
  jobId: rWorkflowsRecordWorkflowActionSchema34Schema.optional(),
  resultHash: rWorkflowsRecordWorkflowActionSchema35Schema.optional(),
  reason: rWorkflowsRecordWorkflowActionSchema36Schema.optional(),
  verifiedAt: rWorkflowsRecordWorkflowActionSchema37Schema,
  launcherTransfer: rWorkflowsRecordWorkflowActionSchema38Schema.optional(),
  smedcReadback: rWorkflowsRecordWorkflowActionSchema39Schema.optional(),
  wecomSendAck: rWorkflowsRecordWorkflowActionSchema40Schema.optional(),
  providerReadback: rWorkflowsRecordWorkflowActionSchema41Schema.optional(),
});

export const bWorkflowsSaveEnterpriseWorkflowSchema0Schema = z
  .number()
  .int()
  .min(0)
  .max(4294967295);

export const rWorkflowsSaveEnterpriseWorkflowSchema0Schema = z
  .string()
  .min(1)
  .max(64)
  .regex(new RegExp("^[A-Za-z0-9_-]+$"));

export const rWorkflowsSaveEnterpriseWorkflowSchema1Schema = z
  .number()
  .int()
  .min(0)
  .max(4294967295);

export const rWorkflowsSaveEnterpriseWorkflowSchema2Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const rWorkflowsSaveEnterpriseWorkflowSchema4Schema = z.literal(1);

export const rWorkflowsSaveEnterpriseWorkflowSchema6Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsSaveEnterpriseWorkflowSchema5Schema = z
  .array(rWorkflowsSaveEnterpriseWorkflowSchema6Schema)
  .min(1)
  .max(2000);

export const rWorkflowsSaveEnterpriseWorkflowSchema7Schema =
  z.literal("action_required");

export const rWorkflowsSaveEnterpriseWorkflowSchema8Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsSaveEnterpriseWorkflowSchema9Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsSaveEnterpriseWorkflowSchema11Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsSaveEnterpriseWorkflowSchema10Schema =
  rWorkflowsSaveEnterpriseWorkflowSchema11Schema;

export const rWorkflowsSaveEnterpriseWorkflowSchema14Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rWorkflowsSaveEnterpriseWorkflowSchema15Schema = z
  .string()
  .min(1)
  .max(1024);

export const rWorkflowsSaveEnterpriseWorkflowSchema16Schema = z
  .string()
  .min(1)
  .max(128);

export const rWorkflowsSaveEnterpriseWorkflowSchema17Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsSaveEnterpriseWorkflowSchema13Schema = z.strictObject({
  storeId: rWorkflowsSaveEnterpriseWorkflowSchema14Schema,
  storeName: z.string().min(1).max(255),
  paths: z
    .array(rWorkflowsSaveEnterpriseWorkflowSchema15Schema)
    .min(1)
    .max(100),
  orgCodes: z
    .array(rWorkflowsSaveEnterpriseWorkflowSchema16Schema)
    .min(1)
    .max(100)
    .optional(),
  fromDay: rWorkflowsSaveEnterpriseWorkflowSchema17Schema,
  untilDay: rWorkflowsSaveEnterpriseWorkflowSchema17Schema.optional(),
});

export const rWorkflowsSaveEnterpriseWorkflowSchema12Schema = z
  .array(rWorkflowsSaveEnterpriseWorkflowSchema13Schema)
  .max(1000);

export const rWorkflowsSaveEnterpriseWorkflowSchema19Schema = z.strictObject({
  path: rWorkflowsSaveEnterpriseWorkflowSchema15Schema,
  departmentId: rWorkflowsSaveEnterpriseWorkflowSchema14Schema,
});

export const rWorkflowsSaveEnterpriseWorkflowSchema18Schema = z
  .array(rWorkflowsSaveEnterpriseWorkflowSchema19Schema)
  .max(2000);

export const rWorkflowsSaveEnterpriseWorkflowSchema20Schema = z.boolean();

export const rWorkflowsSaveEnterpriseWorkflowSchema21Schema =
  rWorkflowsSaveEnterpriseWorkflowSchema0Schema;

export const rWorkflowsSaveEnterpriseWorkflowSchema24Schema = z
  .string()
  .regex(new RegExp("^[A-Za-z0-9._:@-]{1,128}$"));

export const rWorkflowsSaveEnterpriseWorkflowSchema25Schema = z.enum([
  "single",
  "group",
]);

export const rWorkflowsSaveEnterpriseWorkflowSchema23Schema = z.strictObject({
  chatId: rWorkflowsSaveEnterpriseWorkflowSchema24Schema,
  chatType: rWorkflowsSaveEnterpriseWorkflowSchema25Schema,
});

export const rWorkflowsSaveEnterpriseWorkflowSchema22Schema = z
  .array(rWorkflowsSaveEnterpriseWorkflowSchema23Schema)
  .max(20);

export const rWorkflowsSaveEnterpriseWorkflowSchema26Schema = z.enum([
  "business",
  "dishes",
  "in_store_orders",
  "takeaway_orders",
  "combo_sales",
  "delivery_ledger",
  "item_sales",
  "coupon_redemptions",
  "store_dish_catalog",
  "store_cost_cards",
  "dish_catalog",
  "cost_cards",
]);

export const rWorkflowsSaveEnterpriseWorkflowSchema3Schema = z.strictObject({
  schemaVersion: rWorkflowsSaveEnterpriseWorkflowSchema4Schema,
  storeNames: rWorkflowsSaveEnterpriseWorkflowSchema5Schema,
  notificationPolicy: rWorkflowsSaveEnterpriseWorkflowSchema7Schema,
  type: z.literal("meituan-daily-ingestion"),
  lecai: z
    .strictObject({
      companyRef: rWorkflowsSaveEnterpriseWorkflowSchema8Schema,
      accountRef: rWorkflowsSaveEnterpriseWorkflowSchema9Schema.optional(),
      companyName: rWorkflowsSaveEnterpriseWorkflowSchema10Schema.optional(),
      stores: rWorkflowsSaveEnterpriseWorkflowSchema12Schema,
      departments: rWorkflowsSaveEnterpriseWorkflowSchema18Schema,
    })
    .optional(),
  wecomNotification: z
    .strictObject({
      enabled: rWorkflowsSaveEnterpriseWorkflowSchema20Schema,
      botId: rWorkflowsSaveEnterpriseWorkflowSchema21Schema.optional(),
      targets: rWorkflowsSaveEnterpriseWorkflowSchema22Schema,
    })
    .optional(),
  menuVersion: z.literal(1).optional(),
  hqAccountRef: rWorkflowsSaveEnterpriseWorkflowSchema6Schema.optional(),
  datasets: z
    .array(rWorkflowsSaveEnterpriseWorkflowSchema26Schema)
    .min(1)
    .max(12),
  orderScope: z.literal("settled_only"),
  cleanupPolicy: z.literal("confirmed_files_only"),
});

export const rWorkflowsSaveEnterpriseWorkflowSchema29Schema = z.enum([
  "meituan_erp",
  "meituan_reviews",
]);

export const rWorkflowsSaveEnterpriseWorkflowSchema30Schema = z.enum([
  "erp",
  "meituan",
  "dianping",
]);

export const rWorkflowsSaveEnterpriseWorkflowSchema31Schema =
  rWorkflowsSaveEnterpriseWorkflowSchema6Schema;

export const rWorkflowsSaveEnterpriseWorkflowSchema32Schema = z.strictObject({
  product: rWorkflowsSaveEnterpriseWorkflowSchema29Schema,
  channel: rWorkflowsSaveEnterpriseWorkflowSchema30Schema,
  accountRef: rWorkflowsSaveEnterpriseWorkflowSchema6Schema,
  sourceStoreId: rWorkflowsSaveEnterpriseWorkflowSchema31Schema.optional(),
  sourceStoreName: rWorkflowsSaveEnterpriseWorkflowSchema6Schema,
});

export const rWorkflowsSaveEnterpriseWorkflowSchema28Schema = z.strictObject({
  source: rWorkflowsSaveEnterpriseWorkflowSchema32Schema,
  feedbackId: rWorkflowsSaveEnterpriseWorkflowSchema6Schema,
  reason: z.string().min(1).max(2000),
  purpose: z.literal("exclude_source_record"),
});

export const rWorkflowsSaveEnterpriseWorkflowSchema33Schema = z.enum([
  "meituan",
  "dianping",
]);

export const rWorkflowsSaveEnterpriseWorkflowSchema35Schema = z.boolean();

export const rWorkflowsSaveEnterpriseWorkflowSchema37Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const rWorkflowsSaveEnterpriseWorkflowSchema36Schema = z
  .array(rWorkflowsSaveEnterpriseWorkflowSchema37Schema)
  .max(20);

export const rWorkflowsSaveEnterpriseWorkflowSchema38Schema = z
  .string()
  .max(254)
  .regex(
    new RegExp(
      "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
    ),
  );

export const rWorkflowsSaveEnterpriseWorkflowSchema34Schema = z.strictObject({
  enabled: rWorkflowsSaveEnterpriseWorkflowSchema35Schema,
  recipients: rWorkflowsSaveEnterpriseWorkflowSchema36Schema,
  allowedSender: rWorkflowsSaveEnterpriseWorkflowSchema38Schema.optional(),
});

export const rWorkflowsSaveEnterpriseWorkflowSchema39Schema = z.boolean();

export const rWorkflowsSaveEnterpriseWorkflowSchema41Schema = z.strictObject({
  storeNames: rWorkflowsSaveEnterpriseWorkflowSchema5Schema,
  botId: rWorkflowsSaveEnterpriseWorkflowSchema0Schema,
  targets: rWorkflowsSaveEnterpriseWorkflowSchema22Schema,
});

export const rWorkflowsSaveEnterpriseWorkflowSchema40Schema = z
  .array(rWorkflowsSaveEnterpriseWorkflowSchema41Schema)
  .max(100);

export const rWorkflowsSaveEnterpriseWorkflowSchema27Schema = z.strictObject({
  schemaVersion: rWorkflowsSaveEnterpriseWorkflowSchema4Schema,
  storeNames: rWorkflowsSaveEnterpriseWorkflowSchema5Schema,
  notificationPolicy: rWorkflowsSaveEnterpriseWorkflowSchema7Schema,
  type: z.literal("meituan-review-operations"),
  executionPolicy: z.strictObject({
    id: z.literal("verified-review-operations"),
    version: z.literal(1),
  }),
  ignoredReviewIdentities: z
    .array(rWorkflowsSaveEnterpriseWorkflowSchema28Schema)
    .max(2000),
  channels: z
    .array(rWorkflowsSaveEnterpriseWorkflowSchema33Schema)
    .min(1)
    .max(2),
  publication: z.strictObject({
    enabled: z.boolean(),
    storeNames: z
      .array(rWorkflowsSaveEnterpriseWorkflowSchema6Schema)
      .max(2000),
  }),
  brandFacts: z.string().max(20000),
  tone: z.string().max(2000),
  draftNotification: rWorkflowsSaveEnterpriseWorkflowSchema34Schema,
  wecomNotification: z
    .strictObject({
      enabled: rWorkflowsSaveEnterpriseWorkflowSchema39Schema,
      rules: rWorkflowsSaveEnterpriseWorkflowSchema40Schema,
    })
    .optional(),
  cleanupPolicy: z.literal("complete_run_only"),
});

export const rWorkflowsSaveEnterpriseWorkflowSchema43Schema = z.strictObject({
  name: rWorkflowsSaveEnterpriseWorkflowSchema6Schema,
  storeNames: rWorkflowsSaveEnterpriseWorkflowSchema5Schema,
});

export const rWorkflowsSaveEnterpriseWorkflowSchema44Schema = z.boolean();

export const rWorkflowsSaveEnterpriseWorkflowSchema45Schema =
  rWorkflowsSaveEnterpriseWorkflowSchema24Schema;

export const rWorkflowsSaveEnterpriseWorkflowSchema46Schema = z.enum([
  "host",
  "server",
]);

export const rWorkflowsSaveEnterpriseWorkflowSchema47Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkflowsSaveEnterpriseWorkflowSchema42Schema = z.strictObject({
  schemaVersion: rWorkflowsSaveEnterpriseWorkflowSchema4Schema,
  storeNames: rWorkflowsSaveEnterpriseWorkflowSchema5Schema,
  notificationPolicy: rWorkflowsSaveEnterpriseWorkflowSchema7Schema,
  type: z.literal("weekly-business-report"),
  groups: z.array(rWorkflowsSaveEnterpriseWorkflowSchema43Schema).max(100),
  delivery: rWorkflowsSaveEnterpriseWorkflowSchema34Schema,
  wecomDelivery: z
    .strictObject({
      enabled: rWorkflowsSaveEnterpriseWorkflowSchema44Schema,
      botId: rWorkflowsSaveEnterpriseWorkflowSchema45Schema.optional(),
      mode: rWorkflowsSaveEnterpriseWorkflowSchema46Schema.optional(),
      effectiveFrom: rWorkflowsSaveEnterpriseWorkflowSchema47Schema.optional(),
      targets: rWorkflowsSaveEnterpriseWorkflowSchema22Schema,
    })
    .optional(),
  cleanupPolicy: z.literal("retain_final_report"),
});

export const rWorkflowsSaveEnterpriseWorkflowSchema48Schema = z.literal(1);

export const rWorkflowsSaveEnterpriseWorkflowSchema49Schema =
  z.literal("Asia/Shanghai");

export const rWorkflowsSaveEnterpriseWorkflowSchema51Schema = z.strictObject({
  product: z.enum(["meituan_erp", "meituan_reviews"]),
  accountRef: rWorkflowsSaveEnterpriseWorkflowSchema6Schema,
  displayName: rWorkflowsSaveEnterpriseWorkflowSchema6Schema,
  sourceEnterpriseName: rWorkflowsSaveEnterpriseWorkflowSchema6Schema,
  sourceGroupName: rWorkflowsSaveEnterpriseWorkflowSchema6Schema.optional(),
});

export const rWorkflowsSaveEnterpriseWorkflowSchema50Schema = z
  .array(rWorkflowsSaveEnterpriseWorkflowSchema51Schema)
  .max(100);

export const rWorkflowsSaveEnterpriseWorkflowSchema53Schema = z.strictObject({
  source: rWorkflowsSaveEnterpriseWorkflowSchema32Schema,
  storeName: rWorkflowsSaveEnterpriseWorkflowSchema6Schema,
});

export const rWorkflowsSaveEnterpriseWorkflowSchema52Schema = z
  .array(rWorkflowsSaveEnterpriseWorkflowSchema53Schema)
  .max(2000);

export const rWorkflowsSaveEnterpriseWorkflowSchema55Schema = z.strictObject({
  source: rWorkflowsSaveEnterpriseWorkflowSchema32Schema,
  reason: z.string().min(1).max(2000),
});

export const rWorkflowsSaveEnterpriseWorkflowSchema54Schema = z
  .array(rWorkflowsSaveEnterpriseWorkflowSchema55Schema)
  .max(2000);

export const rWorkflowsSaveEnterpriseWorkflowSchema56Schema = z.strictObject({
  code: z.string().min(1).max(128),
  path: rWorkflowsSaveEnterpriseWorkflowSchema15Schema,
  departments: z
    .array(rWorkflowsSaveEnterpriseWorkflowSchema15Schema)
    .max(1000),
});

export const rWorkflowsSaveEnterpriseWorkflowSchema59Schema =
  rWorkflowsSaveEnterpriseWorkflowSchema6Schema;

export const rWorkflowsSaveEnterpriseWorkflowSchema60Schema = z.strictObject({
  chatId: rWorkflowsSaveEnterpriseWorkflowSchema24Schema,
  chatType: rWorkflowsSaveEnterpriseWorkflowSchema25Schema,
  displayName: rWorkflowsSaveEnterpriseWorkflowSchema59Schema,
});

export const rWorkflowsSaveEnterpriseWorkflowSchema58Schema = z.strictObject({
  botId: rWorkflowsSaveEnterpriseWorkflowSchema24Schema,
  displayName: rWorkflowsSaveEnterpriseWorkflowSchema59Schema,
  targets: z.array(rWorkflowsSaveEnterpriseWorkflowSchema60Schema).max(200),
});

export const rWorkflowsSaveEnterpriseWorkflowSchema57Schema = z.strictObject({
  discoveredAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
      ),
    ),
  bots: z.array(rWorkflowsSaveEnterpriseWorkflowSchema58Schema).max(10),
  installationId: rWorkflowsSaveEnterpriseWorkflowSchema0Schema,
  deviceAlias: rWorkflowsSaveEnterpriseWorkflowSchema6Schema,
});

export const bWorkflowsWecomNotificationsSchema0Schema = z
  .string()
  .min(1)
  .max(128);

export const bWorkflowsWecomNotificationsSchema1Schema = z.boolean();

export const bWorkflowsWecomNotificationsSchema4Schema = z
  .string()
  .min(1)
  .max(255);

export const bWorkflowsWecomNotificationsSchema5Schema = z.strictObject({
  chatId: z.string().regex(new RegExp("^[A-Za-z0-9._:@-]{1,128}$")),
  chatType: z.enum(["single", "group"]),
});

export const bWorkflowsWecomNotificationsSchema3Schema = z.strictObject({
  storeNames: z
    .array(bWorkflowsWecomNotificationsSchema4Schema)
    .min(1)
    .max(2000),
  botId: z.string().min(1).max(64).regex(new RegExp("^[A-Za-z0-9_-]+$")),
  targets: z.array(bWorkflowsWecomNotificationsSchema5Schema).max(20),
});

export const bWorkflowsWecomNotificationsSchema2Schema = z
  .array(bWorkflowsWecomNotificationsSchema3Schema)
  .max(100);

export const rWorkflowsWecomNotificationsSchema0Schema = z.boolean();

export const rWorkflowsWecomNotificationsSchema3Schema = z
  .string()
  .min(1)
  .max(255);

export const rWorkflowsWecomNotificationsSchema4Schema = z
  .string()
  .min(1)
  .max(64)
  .regex(new RegExp("^[A-Za-z0-9_-]+$"));

export const rWorkflowsWecomNotificationsSchema6Schema = z
  .string()
  .regex(new RegExp("^[A-Za-z0-9._:@-]{1,128}$"));

export const rWorkflowsWecomNotificationsSchema7Schema = z.enum([
  "single",
  "group",
]);

export const rWorkflowsWecomNotificationsSchema5Schema = z.strictObject({
  chatId: rWorkflowsWecomNotificationsSchema6Schema,
  chatType: rWorkflowsWecomNotificationsSchema7Schema,
});

export const rWorkflowsWecomNotificationsSchema2Schema = z.strictObject({
  storeNames: z
    .array(rWorkflowsWecomNotificationsSchema3Schema)
    .min(1)
    .max(2000),
  botId: rWorkflowsWecomNotificationsSchema4Schema,
  targets: z.array(rWorkflowsWecomNotificationsSchema5Schema).max(20),
});

export const rWorkflowsWecomNotificationsSchema1Schema = z
  .array(rWorkflowsWecomNotificationsSchema2Schema)
  .max(100);

export const rWorkflowsWecomNotificationsSchema9Schema =
  rWorkflowsWecomNotificationsSchema3Schema;

export const rWorkflowsWecomNotificationsSchema10Schema = z.strictObject({
  chatId: rWorkflowsWecomNotificationsSchema6Schema,
  chatType: rWorkflowsWecomNotificationsSchema7Schema,
  displayName: rWorkflowsWecomNotificationsSchema9Schema,
});

export const rWorkflowsWecomNotificationsSchema8Schema = z.strictObject({
  botId: rWorkflowsWecomNotificationsSchema6Schema,
  displayName: rWorkflowsWecomNotificationsSchema9Schema,
  targets: z.array(rWorkflowsWecomNotificationsSchema10Schema).max(200),
});

export const bWorkflowsWecomRobotsSchema0Schema = z.string().min(1).max(512);

export const bWorkflowsWecomRobotsSchema1Schema = z.string().min(1).max(255);

export const bWorkflowsWecomRobotsSchema2Schema = z
  .string()
  .regex(new RegExp("^[A-Za-z0-9_-]{1,64}$"));

export const bWorkflowsWecomRobotsSchema3Schema = z
  .number()
  .int()
  .min(0)
  .max(4294967295);

export const rWorkflowsWecomRobotsSchema0Schema = z
  .string()
  .regex(new RegExp("^[A-Za-z0-9_-]{1,64}$"));

export const rWorkflowsWecomRobotsSchema1Schema = z.string().min(1).max(255);

export const rWorkflowsWecomRobotsSchema2Schema = z.string().min(1).max(128);

export const rWorkflowsWecomRobotsSchema3Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const bWorkforceCommandSchema0Schema = z.string().min(1).max(128);

export const bWorkforceCommandSchema1Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bWorkforceCommandSchema2Schema = z
  .number()
  .int()
  .min(0)
  .max(2147483647);

export const bWorkforceCommandSchema3Schema = z.string().min(1).max(32);

export const bWorkforceCommandSchema4Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bWorkforceCommandSchema7Schema = z.strictObject({
  start: z.number().int().min(0).max(2879),
  end: z.number().int().min(1).max(2880),
});

export const bWorkforceCommandSchema6Schema = z.strictObject({
  employeeUid: bWorkforceCommandSchema1Schema,
  rest: z.boolean(),
  segments: z.array(bWorkforceCommandSchema7Schema).max(12),
});

export const bWorkforceCommandSchema5Schema = z
  .array(bWorkforceCommandSchema6Schema)
  .max(500);

export const bWorkforceCommandSchema8Schema = z.number().int().min(0).max(2880);

export const bWorkforceCommandSchema9Schema = z.enum(["start", "end"]);

export const bWorkforceCommandSchema10Schema = z
  .string()
  .min(1)
  .max(500)
  .regex(new RegExp("\\S"));

export const rWorkforceCommandSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const rWorkforceContextSchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkforceContextSchema1Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bWorkforceQuerySchema0Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bWorkforceQuerySchema1Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bWorkforceQuerySchema2Schema = z.string().min(1).max(128);

export const bWorkforceQuerySchema3Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const bWorkforceQuerySchema4Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const bWorkforceQuerySchema5Schema = z
  .string()
  .regex(new RegExp("^[1-9]\\d{3}-(0[1-9]|1[0-2])$"));

export const rWorkforceQuerySchema1Schema = z.union([z.number(), z.null()]);

export const rWorkforceQuerySchema3Schema = z
  .number()
  .int()
  .min(0)
  .max(9007199254740991);

export const rWorkforceQuerySchema2Schema = z.union([
  rWorkforceQuerySchema3Schema,
  z.null(),
]);

export const rWorkforceQuerySchema4Schema = z.union([
  rWorkforceQuerySchema3Schema,
  z.null(),
]);

export const rWorkforceQuerySchema5Schema = z.union([
  rWorkforceQuerySchema3Schema,
  z.null(),
]);

export const rWorkforceQuerySchema6Schema = z.enum([
  "complete",
  "partial",
  "unavailable",
]);

export const rWorkforceQuerySchema7Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rWorkforceQuerySchema0Schema = z.strictObject({
  sales: rWorkforceQuerySchema1Schema,
  orders: rWorkforceQuerySchema2Schema,
  people: rWorkforceQuerySchema4Schema,
  seconds: rWorkforceQuerySchema5Schema,
  unknownPeople: rWorkforceQuerySchema3Schema,
  salesPerHour: rWorkforceQuerySchema1Schema,
  ordersPerHour: rWorkforceQuerySchema1Schema,
  salesPerPerson: rWorkforceQuerySchema1Schema,
  ordersPerPerson: rWorkforceQuerySchema1Schema,
  coverage: rWorkforceQuerySchema6Schema,
  storeId: rWorkforceQuerySchema7Schema,
  day: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    ),
  departmentId: z.union([rWorkforceQuerySchema7Schema, z.null()]),
  unassigned: z.boolean(),
  departmentName: z.union([z.string(), z.null()]),
  bucket: z.string(),
  source: z.enum(["lecai", "native"]),
  plannedSeconds: rWorkforceQuerySchema3Schema,
  dueSeconds: z.union([rWorkforceQuerySchema3Schema, z.null()]),
  locatedSeconds: rWorkforceQuerySchema3Schema,
  unassignedSeconds: rWorkforceQuerySchema3Schema,
  unlocatedSeconds: rWorkforceQuerySchema3Schema,
  completePeople: rWorkforceQuerySchema3Schema,
  unassignedSales: rWorkforceQuerySchema1Schema,
  salesDifference: rWorkforceQuerySchema1Schema,
  orderDifference: z.union([
    z.number().int().min(-9007199254740991).max(9007199254740991),
    z.null(),
  ]),
  missingTimeOrders: rWorkforceQuerySchema3Schema,
  warnings: z.array(z.string()),
  version: z.string(),
});

export const rWorkforceQuerySchema8Schema = z
  .string()
  .regex(
    new RegExp(
      "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
    ),
  );

export const rWorkforceQuerySchema9Schema = z
  .number()
  .int()
  .min(0)
  .max(2147483647);

export const rWorkforceQuerySchema10Schema = z.string().min(1).max(32);

export const rWorkforceQuerySchema11Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
    ),
  );

export const rWorkforceQuerySchema12Schema = z
  .string()
  .regex(
    new RegExp(
      "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
    ),
  );

export const rWorkforceQuerySchema14Schema = z.string().min(1).max(128);

export const rWorkforceQuerySchema13Schema = z.strictObject({
  start: z.number().int().min(-9007199254740991).max(9007199254740991),
  end: z.number().int().min(-9007199254740991).max(9007199254740991),
  version: z.union([rWorkforceQuerySchema14Schema, z.null()]),
});

export const rWorkforceQuerySchema15Schema = z.string();

export const rWorkforceQuerySchema16Schema = z.string();

export const rWorkforceQuerySchema20Schema = z.number().int().min(0).max(2879);

export const rWorkforceQuerySchema21Schema = z.number().int().min(1).max(2880);

export const rWorkforceQuerySchema19Schema = z.strictObject({
  start: rWorkforceQuerySchema20Schema,
  end: rWorkforceQuerySchema21Schema,
});

export const rWorkforceQuerySchema18Schema = z.strictObject({
  employeeUid: rWorkforceQuerySchema8Schema,
  rest: z.boolean(),
  segments: z.array(rWorkforceQuerySchema19Schema).max(12),
});

export const rWorkforceQuerySchema17Schema = z
  .array(rWorkforceQuerySchema18Schema)
  .max(500);

export const rWorkforceQuerySchema24Schema = z.enum(["start", "end"]);

export const rWorkforceQuerySchema25Schema = z.number().int().min(0).max(2880);

export const rWorkforceQuerySchema27Schema = z.enum([
  "missing_start",
  "missing_end",
  "late",
  "early",
  "unplanned",
  "rest",
  "extra",
  "ambiguous",
  "outside",
  "pending",
  "awaiting",
]);

export const rWorkforceQuerySchema26Schema = z.strictObject({
  start: rWorkforceQuerySchema20Schema,
  end: rWorkforceQuerySchema21Schema,
  startAt: z.union([rWorkforceQuerySchema11Schema, z.null()]),
  endAt: z.union([rWorkforceQuerySchema11Schema, z.null()]),
  issues: z.array(rWorkforceQuerySchema27Schema),
});

export const rWorkforceQuerySchema28Schema = z.strictObject({
  id: rWorkforceQuerySchema8Schema,
  at: rWorkforceQuerySchema11Schema,
  source: z.enum(["web", "mcp", "wecom", "correction"]),
  businessDate: z.union([rWorkforceQuerySchema12Schema, z.null()]),
  matched: z.union([
    z.strictObject({
      minute: rWorkforceQuerySchema25Schema,
      edge: rWorkforceQuerySchema24Schema,
    }),
    z.null(),
  ]),
  excluded: z.boolean(),
  reviewed: z.boolean().optional(),
  reason: z.union([z.string(), z.null()]),
});

export const rWorkforceQuerySchema23Schema = z.strictObject({
  employeeUid: rWorkforceQuerySchema8Schema,
  name: rWorkforceQuerySchema15Schema,
  departmentId: rWorkforceQuerySchema8Schema,
  departmentName: rWorkforceQuerySchema16Schema,
  id: rWorkforceQuerySchema8Schema,
  day: rWorkforceQuerySchema12Schema,
  edge: rWorkforceQuerySchema24Schema,
  minute: rWorkforceQuerySchema25Schema,
  proposedAt: rWorkforceQuerySchema11Schema,
  reason: z.string().min(1).max(500).regex(new RegExp("\\S")),
  status: z.enum(["pending", "approved", "rejected"]),
  submittedAt: rWorkforceQuerySchema11Schema,
  submittedBy: z.string(),
  reviewedBy: z.union([z.string(), z.null()]),
  reviewedAt: z.union([rWorkforceQuerySchema11Schema, z.null()]),
  comment: z.union([z.string(), z.null()]),
  evidenceVersion: rWorkforceQuerySchema14Schema,
  stale: z.boolean(),
  canApprove: z.boolean(),
  verifiedMinutes: z.union([z.number(), z.null()]),
  projectedMinutes: z.union([z.number(), z.null()]),
  segments: z.array(rWorkforceQuerySchema26Schema),
  punches: z.array(rWorkforceQuerySchema28Schema),
});

export const rWorkforceQuerySchema22Schema = z.array(
  rWorkforceQuerySchema23Schema,
);

export const rWorkforceQuerySchema30Schema = z.number();

export const rWorkforceQuerySchema31Schema = z.union([z.number(), z.null()]);

export const rWorkforceQuerySchema32Schema = z.array(
  rWorkforceQuerySchema27Schema,
);

export const rWorkforceQuerySchema33Schema = z.boolean();

export const rWorkforceQuerySchema29Schema = z.strictObject({
  employeeUid: rWorkforceQuerySchema8Schema,
  name: rWorkforceQuerySchema15Schema,
  departmentId: rWorkforceQuerySchema8Schema,
  departmentName: rWorkforceQuerySchema16Schema,
  plannedMinutes: rWorkforceQuerySchema30Schema,
  verifiedMinutes: rWorkforceQuerySchema31Schema,
  issues: rWorkforceQuerySchema32Schema,
  unresolved: rWorkforceQuerySchema33Schema,
  rest: z.boolean(),
  segments: z.array(rWorkforceQuerySchema26Schema),
  punches: z.array(rWorkforceQuerySchema28Schema),
});

export const rWorkforceQuerySchema34Schema = z
  .string()
  .regex(new RegExp("^[1-9]\\d{3}-(0[1-9]|1[0-2])$"));

export const accountManagementCreateBodySchema = z.strictObject({
  expectedVersion: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
  email: z
    .string()
    .max(254)
    .regex(
      new RegExp(
        "^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$",
      ),
    ),
  role: z.enum(["employee", "admin"]),
  clearance: z.number().int().min(0).max(3),
});

export type AccountManagementCreateBody = z.infer<
  typeof accountManagementCreateBodySchema
>;

export const accountManagementCreateParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type AccountManagementCreateParams = z.infer<
  typeof accountManagementCreateParamsSchema
>;

export const accountManagementCreateQuerySchema = z.strictObject({});

export type AccountManagementCreateQuery = z.infer<
  typeof accountManagementCreateQuerySchema
>;

export const accountManagementCreateResponseSchema = z.strictObject({
  userAccountId: z.string(),
  deliveryStatus: z.enum(["submitted", "failed", "unknown"]),
});

export type AccountManagementCreateResponse = z.infer<
  typeof accountManagementCreateResponseSchema
>;

export const accountManagementListBodySchema = z.strictObject({});

export type AccountManagementListBody = z.infer<
  typeof accountManagementListBodySchema
>;

export const accountManagementListParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type AccountManagementListParams = z.infer<
  typeof accountManagementListParamsSchema
>;

export const accountManagementListQuerySchema = z.strictObject({});

export type AccountManagementListQuery = z.infer<
  typeof accountManagementListQuerySchema
>;

export const accountManagementListResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  invitationsEnabled: z.boolean(),
  accounts: z.array(
    z.strictObject({
      userAccountId: z.string(),
      displayName: z.string(),
      email: z.string(),
      role: z.enum(["employee", "admin"]),
      clearance: z.number().int().min(0).max(3),
      disabled: z.boolean(),
      setupStatus: z.enum(["missing", "pending", "set", "disabled"]),
      deliveryStatus: z.union([
        z.enum(["submitted", "failed", "unknown"]),
        z.null(),
      ]),
      canResend: z.boolean(),
    }),
  ),
});

export type AccountManagementListResponse = z.infer<
  typeof accountManagementListResponseSchema
>;

export const accountManagementResendBodySchema = z.strictObject({
  expectedVersion: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
});

export type AccountManagementResendBody = z.infer<
  typeof accountManagementResendBodySchema
>;

export const accountManagementResendParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
  userAccountId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type AccountManagementResendParams = z.infer<
  typeof accountManagementResendParamsSchema
>;

export const accountManagementResendQuerySchema = z.strictObject({});

export type AccountManagementResendQuery = z.infer<
  typeof accountManagementResendQuerySchema
>;

export const accountManagementResendResponseSchema = z.strictObject({
  userAccountId: z.string(),
  deliveryStatus: z.enum(["submitted", "failed", "unknown"]),
});

export type AccountManagementResendResponse = z.infer<
  typeof accountManagementResendResponseSchema
>;

export const deviceVerificationReadBodySchema = z.strictObject({});

export type DeviceVerificationReadBody = z.infer<
  typeof deviceVerificationReadBodySchema
>;

export const deviceVerificationReadParamsSchema = z.strictObject({});

export type DeviceVerificationReadParams = z.infer<
  typeof deviceVerificationReadParamsSchema
>;

export const deviceVerificationReadQuerySchema = z.strictObject({
  userCode: z.string().optional(),
});

export type DeviceVerificationReadQuery = z.infer<
  typeof deviceVerificationReadQuerySchema
>;

export const deviceVerificationReadResponseSchema = z.strictObject({
  instanceName: z.string(),
  instanceHostname: z.string(),
  csrfToken: z.string(),
});

export type DeviceVerificationReadResponse = z.infer<
  typeof deviceVerificationReadResponseSchema
>;

export const deviceVerificationSignInBodySchema = z.strictObject({
  userCode: z.string(),
  email: z.string(),
  password: z.string(),
});

export type DeviceVerificationSignInBody = z.infer<
  typeof deviceVerificationSignInBodySchema
>;

export const deviceVerificationSignInParamsSchema = z.strictObject({});

export type DeviceVerificationSignInParams = z.infer<
  typeof deviceVerificationSignInParamsSchema
>;

export const deviceVerificationSignInQuerySchema = z.strictObject({});

export type DeviceVerificationSignInQuery = z.infer<
  typeof deviceVerificationSignInQuerySchema
>;

export const deviceVerificationSignInResponseSchema = z.strictObject({
  ok: z.literal(true),
});

export type DeviceVerificationSignInResponse = z.infer<
  typeof deviceVerificationSignInResponseSchema
>;

export const directoryCheckDepartmentNameBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  name: z.string().min(1).max(255),
  excludeDepartmentId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    )
    .optional(),
});

export type DirectoryCheckDepartmentNameBody = z.infer<
  typeof directoryCheckDepartmentNameBodySchema
>;

export const directoryCheckDepartmentNameParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type DirectoryCheckDepartmentNameParams = z.infer<
  typeof directoryCheckDepartmentNameParamsSchema
>;

export const directoryCheckDepartmentNameQuerySchema = z.strictObject({});

export type DirectoryCheckDepartmentNameQuery = z.infer<
  typeof directoryCheckDepartmentNameQuerySchema
>;

export const directoryCheckDepartmentNameResponseSchema = z.strictObject({
  duplicate: z.boolean(),
});

export type DirectoryCheckDepartmentNameResponse = z.infer<
  typeof directoryCheckDepartmentNameResponseSchema
>;

export const directoryCreateEmployeeBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  name: z.string().min(1).max(255),
  departmentId: bDirectoryCreateEmployeeSchema0Schema,
  scope: z.union([
    z.strictObject({
      ownership: z.literal("group"),
      storeId: z.null(),
    }),
    z.strictObject({
      ownership: z.literal("store"),
      storeId: bDirectoryCreateEmployeeSchema0Schema,
    }),
  ]),
});

export type DirectoryCreateEmployeeBody = z.infer<
  typeof directoryCreateEmployeeBodySchema
>;

export const directoryCreateEmployeeParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type DirectoryCreateEmployeeParams = z.infer<
  typeof directoryCreateEmployeeParamsSchema
>;

export const directoryCreateEmployeeQuerySchema = z.strictObject({});

export type DirectoryCreateEmployeeQuery = z.infer<
  typeof directoryCreateEmployeeQuerySchema
>;

export const directoryCreateEmployeeResponseSchema = z.strictObject({
  employeeUid: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
});

export type DirectoryCreateEmployeeResponse = z.infer<
  typeof directoryCreateEmployeeResponseSchema
>;

export const directoryGetEmployeeBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  employeeUid: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  includeIncomplete: z.boolean().optional(),
});

export type DirectoryGetEmployeeBody = z.infer<
  typeof directoryGetEmployeeBodySchema
>;

export const directoryGetEmployeeParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type DirectoryGetEmployeeParams = z.infer<
  typeof directoryGetEmployeeParamsSchema
>;

export const directoryGetEmployeeQuerySchema = z.strictObject({});

export type DirectoryGetEmployeeQuery = z.infer<
  typeof directoryGetEmployeeQuerySchema
>;

export const directoryGetEmployeeResponseSchema = z.strictObject({
  employee: z.strictObject({
    employeeUid: rDirectoryGetEmployeeSchema0Schema,
    name: z.string(),
    departmentId: z.union([rDirectoryGetEmployeeSchema0Schema, z.null()]),
    departmentName: z.union([z.string(), z.null()]),
    incomplete: z.boolean().optional(),
    suggestedDepartmentId: rDirectoryGetEmployeeSchema0Schema.optional(),
    thirdPartyEmployeeIds: z.object({}).catchall(z.string()).optional(),
    scope: z.union([
      z.strictObject({
        ownership: z.literal("group"),
        storeId: z.null(),
        storeName: z.null(),
      }),
      z.strictObject({
        ownership: z.literal("store"),
        storeId: rDirectoryGetEmployeeSchema0Schema,
        storeName: z.string(),
      }),
    ]),
    status: z.enum(["active", "departed"]),
    version: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
  }),
});

export type DirectoryGetEmployeeResponse = z.infer<
  typeof directoryGetEmployeeResponseSchema
>;

export const directoryListDirectoryBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  management: z.boolean().optional(),
});

export type DirectoryListDirectoryBody = z.infer<
  typeof directoryListDirectoryBodySchema
>;

export const directoryListDirectoryParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type DirectoryListDirectoryParams = z.infer<
  typeof directoryListDirectoryParamsSchema
>;

export const directoryListDirectoryQuerySchema = z.strictObject({});

export type DirectoryListDirectoryQuery = z.infer<
  typeof directoryListDirectoryQuerySchema
>;

export const directoryListDirectoryResponseSchema = z.strictObject({
  enterpriseKey: z.string(),
  enterpriseName: z.string(),
  stores: z.array(
    z.strictObject({
      storeId: rDirectoryListDirectorySchema0Schema,
      storeKey: z.string().optional(),
      name: z.string(),
      status: z.enum(["confirmed", "pending", "historical", "retired"]),
      version: rDirectoryListDirectorySchema1Schema,
    }),
  ),
  departments: z.array(
    z.strictObject({
      departmentId: rDirectoryListDirectorySchema0Schema,
      name: z.string(),
      status: z.enum(["active", "retired"]),
      version: rDirectoryListDirectorySchema1Schema,
    }),
  ),
});

export type DirectoryListDirectoryResponse = z.infer<
  typeof directoryListDirectoryResponseSchema
>;

export const directoryListEmployeesBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  status: z.enum(["active", "departed"]).optional(),
  includeIncomplete: z.boolean().optional(),
  incompleteOnly: z.boolean().optional(),
  search: z.string().max(255).optional(),
  departmentId: bDirectoryListEmployeesSchema0Schema.optional(),
  storeId: bDirectoryListEmployeesSchema0Schema.optional(),
  cursor: bDirectoryListEmployeesSchema0Schema.optional(),
  limit: z.number().int().min(1).max(100).optional(),
});

export type DirectoryListEmployeesBody = z.infer<
  typeof directoryListEmployeesBodySchema
>;

export const directoryListEmployeesParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type DirectoryListEmployeesParams = z.infer<
  typeof directoryListEmployeesParamsSchema
>;

export const directoryListEmployeesQuerySchema = z.strictObject({});

export type DirectoryListEmployeesQuery = z.infer<
  typeof directoryListEmployeesQuerySchema
>;

export const directoryListEmployeesResponseSchema = z.strictObject({
  employees: z.array(
    z.strictObject({
      employeeUid: rDirectoryListEmployeesSchema0Schema,
      name: z.string(),
      departmentId: z.union([rDirectoryListEmployeesSchema0Schema, z.null()]),
      departmentName: z.union([z.string(), z.null()]),
      incomplete: z.boolean().optional(),
      suggestedDepartmentId: rDirectoryListEmployeesSchema0Schema.optional(),
      thirdPartyEmployeeIds: z.object({}).catchall(z.string()).optional(),
      scope: z.union([
        z.strictObject({
          ownership: z.literal("group"),
          storeId: z.null(),
          storeName: z.null(),
        }),
        z.strictObject({
          ownership: z.literal("store"),
          storeId: rDirectoryListEmployeesSchema0Schema,
          storeName: z.string(),
        }),
      ]),
      status: z.enum(["active", "departed"]),
      version: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
    }),
  ),
  access: z.enum(["none", "partial", "all"]),
  nextCursor: z.union([rDirectoryListEmployeesSchema0Schema, z.null()]),
});

export type DirectoryListEmployeesResponse = z.infer<
  typeof directoryListEmployeesResponseSchema
>;

export const directoryListIdentityIssuesBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
});

export type DirectoryListIdentityIssuesBody = z.infer<
  typeof directoryListIdentityIssuesBodySchema
>;

export const directoryListIdentityIssuesParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type DirectoryListIdentityIssuesParams = z.infer<
  typeof directoryListIdentityIssuesParamsSchema
>;

export const directoryListIdentityIssuesQuerySchema = z.strictObject({});

export type DirectoryListIdentityIssuesQuery = z.infer<
  typeof directoryListIdentityIssuesQuerySchema
>;

export const directoryListIdentityIssuesResponseSchema = z.strictObject({
  issues: z.array(
    z.strictObject({
      id: rDirectoryListIdentityIssuesSchema0Schema,
      version: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
      name: z.string(),
      externalId: z.string(),
      reason: z.string(),
      days: z.number().int().min(0).max(9007199254740991),
      employeeUid: z.union([
        rDirectoryListIdentityIssuesSchema0Schema,
        z.null(),
      ]),
    }),
  ),
});

export type DirectoryListIdentityIssuesResponse = z.infer<
  typeof directoryListIdentityIssuesResponseSchema
>;

export const directoryManageDepartmentBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  operation: z.union([
    z.strictObject({
      kind: z.literal("create"),
      name: bDirectoryManageDepartmentSchema0Schema,
    }),
    z.strictObject({
      kind: z.literal("rename"),
      departmentId: bDirectoryManageDepartmentSchema1Schema,
      expectedVersion: bDirectoryManageDepartmentSchema2Schema,
      name: bDirectoryManageDepartmentSchema0Schema,
    }),
    z.strictObject({
      kind: z.literal("retire"),
      departmentId: bDirectoryManageDepartmentSchema1Schema,
      expectedVersion: bDirectoryManageDepartmentSchema2Schema,
    }),
    z.strictObject({
      kind: z.literal("restore"),
      departmentId: bDirectoryManageDepartmentSchema1Schema,
      expectedVersion: bDirectoryManageDepartmentSchema2Schema,
    }),
  ]),
});

export type DirectoryManageDepartmentBody = z.infer<
  typeof directoryManageDepartmentBodySchema
>;

export const directoryManageDepartmentParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type DirectoryManageDepartmentParams = z.infer<
  typeof directoryManageDepartmentParamsSchema
>;

export const directoryManageDepartmentQuerySchema = z.strictObject({});

export type DirectoryManageDepartmentQuery = z.infer<
  typeof directoryManageDepartmentQuerySchema
>;

export const directoryManageDepartmentResponseSchema = z.strictObject({
  departmentId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  version: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
});

export type DirectoryManageDepartmentResponse = z.infer<
  typeof directoryManageDepartmentResponseSchema
>;

export const directoryManageStoreBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  operation: z.union([
    z.strictObject({
      kind: z.literal("create"),
      name: bDirectoryManageStoreSchema0Schema,
    }),
    z.strictObject({
      kind: z.literal("rename"),
      storeId: bDirectoryManageStoreSchema1Schema,
      expectedVersion: bDirectoryManageStoreSchema2Schema,
      name: bDirectoryManageStoreSchema0Schema,
    }),
    z.strictObject({
      kind: z.literal("confirm"),
      storeId: bDirectoryManageStoreSchema1Schema,
      expectedVersion: bDirectoryManageStoreSchema2Schema,
    }),
    z.strictObject({
      kind: z.literal("historical"),
      storeId: bDirectoryManageStoreSchema1Schema,
      expectedVersion: bDirectoryManageStoreSchema2Schema,
    }),
    z.strictObject({
      kind: z.literal("retire"),
      storeId: bDirectoryManageStoreSchema1Schema,
      expectedVersion: bDirectoryManageStoreSchema2Schema,
    }),
    z.strictObject({
      kind: z.literal("restore"),
      storeId: bDirectoryManageStoreSchema1Schema,
      expectedVersion: bDirectoryManageStoreSchema2Schema,
    }),
  ]),
});

export type DirectoryManageStoreBody = z.infer<
  typeof directoryManageStoreBodySchema
>;

export const directoryManageStoreParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type DirectoryManageStoreParams = z.infer<
  typeof directoryManageStoreParamsSchema
>;

export const directoryManageStoreQuerySchema = z.strictObject({});

export type DirectoryManageStoreQuery = z.infer<
  typeof directoryManageStoreQuerySchema
>;

export const directoryManageStoreResponseSchema = z.strictObject({
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  version: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
});

export type DirectoryManageStoreResponse = z.infer<
  typeof directoryManageStoreResponseSchema
>;

export const directoryResolveIdentityBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  storeId: bDirectoryResolveIdentitySchema0Schema,
  id: bDirectoryResolveIdentitySchema0Schema,
  expectedVersion: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
  employeeUid: z.union([bDirectoryResolveIdentitySchema0Schema, z.null()]),
});

export type DirectoryResolveIdentityBody = z.infer<
  typeof directoryResolveIdentityBodySchema
>;

export const directoryResolveIdentityParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type DirectoryResolveIdentityParams = z.infer<
  typeof directoryResolveIdentityParamsSchema
>;

export const directoryResolveIdentityQuerySchema = z.strictObject({});

export type DirectoryResolveIdentityQuery = z.infer<
  typeof directoryResolveIdentityQuerySchema
>;

export const directoryResolveIdentityResponseSchema = z.strictObject({
  employeeUid: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
});

export type DirectoryResolveIdentityResponse = z.infer<
  typeof directoryResolveIdentityResponseSchema
>;

export const directoryUpdateEmployeeBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  employeeUid: bDirectoryUpdateEmployeeSchema0Schema,
  expectedVersion: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
  name: z.string().min(1).max(255),
  departmentId: bDirectoryUpdateEmployeeSchema0Schema,
  scope: z.union([
    z.strictObject({
      ownership: z.literal("group"),
      storeId: z.null(),
    }),
    z.strictObject({
      ownership: z.literal("store"),
      storeId: bDirectoryUpdateEmployeeSchema0Schema,
    }),
  ]),
  status: z.enum(["active", "departed"]),
});

export type DirectoryUpdateEmployeeBody = z.infer<
  typeof directoryUpdateEmployeeBodySchema
>;

export const directoryUpdateEmployeeParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type DirectoryUpdateEmployeeParams = z.infer<
  typeof directoryUpdateEmployeeParamsSchema
>;

export const directoryUpdateEmployeeQuerySchema = z.strictObject({});

export type DirectoryUpdateEmployeeQuery = z.infer<
  typeof directoryUpdateEmployeeQuerySchema
>;

export const directoryUpdateEmployeeResponseSchema = z.strictObject({
  employeeUid: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  version: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
});

export type DirectoryUpdateEmployeeResponse = z.infer<
  typeof directoryUpdateEmployeeResponseSchema
>;

export const inspectionsContextBodySchema = z.strictObject({});

export type InspectionsContextBody = z.infer<
  typeof inspectionsContextBodySchema
>;

export const inspectionsContextParamsSchema = z.strictObject({});

export type InspectionsContextParams = z.infer<
  typeof inspectionsContextParamsSchema
>;

export const inspectionsContextQuerySchema = z.strictObject({
  cursor: qInspectionsContextSchema0Schema.optional(),
  limit: qInspectionsContextSchema1Schema.optional(),
  enterpriseKey: qInspectionsContextSchema2Schema.optional(),
  storeId: qInspectionsContextSchema3Schema.optional(),
  inspectionDate: qInspectionsContextSchema4Schema.optional(),
});

export type InspectionsContextQuery = z.infer<
  typeof inspectionsContextQuerySchema
>;

export const inspectionsContextResponseSchema = z.strictObject({
  items: z.array(rInspectionsContextSchema0Schema).max(50),
  nextCursor: z.union([z.string().min(1).max(4096), z.null()]),
  preflight: z
    .strictObject({
      enterpriseKey: rInspectionsContextSchema1Schema,
      storeId: rInspectionsContextSchema6Schema,
      inspectionDate: z
        .string()
        .regex(
          new RegExp(
            "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
          ),
        ),
      canReadInspections: rInspectionsContextSchema3Schema,
      canFillInspections: rInspectionsContextSchema4Schema,
      canManageInspectionTemplates: rInspectionsContextSchema5Schema,
    })
    .optional(),
});

export type InspectionsContextResponse = z.infer<
  typeof inspectionsContextResponseSchema
>;

export const inspectionsDayBodySchema = z.strictObject({});

export type InspectionsDayBody = z.infer<typeof inspectionsDayBodySchema>;

export const inspectionsDayParamsSchema = z.strictObject({});

export type InspectionsDayParams = z.infer<typeof inspectionsDayParamsSchema>;

export const inspectionsDayQuerySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  inspectionDate: z
    .string()
    .regex(
      new RegExp(
        "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    ),
  cursor: z.string().min(1).max(4096).optional(),
  limit: z.number().int().min(1).max(50).optional(),
});

export type InspectionsDayQuery = z.infer<typeof inspectionsDayQuerySchema>;

export const inspectionsDayResponseSchema = z.strictObject({
  items: z.array(rInspectionsDaySchema0Schema).max(50),
  nextCursor: z.union([z.string().min(1).max(4096), z.null()]),
});

export type InspectionsDayResponse = z.infer<
  typeof inspectionsDayResponseSchema
>;

export const inspectionsPatchesBodySchema = z.strictObject({
  patches: bInspectionsPatchesSchema0Schema,
});

export type InspectionsPatchesBody = z.infer<
  typeof inspectionsPatchesBodySchema
>;

export const inspectionsPatchesParamsSchema = z.strictObject({});

export type InspectionsPatchesParams = z.infer<
  typeof inspectionsPatchesParamsSchema
>;

export const inspectionsPatchesQuerySchema = z.strictObject({});

export type InspectionsPatchesQuery = z.infer<
  typeof inspectionsPatchesQuerySchema
>;

export const inspectionsPatchesResponseSchema = z.strictObject({
  results: z.array(rInspectionsPatchesSchema0Schema).min(1).max(10),
});

export type InspectionsPatchesResponse = z.infer<
  typeof inspectionsPatchesResponseSchema
>;

export const inspectionsPhotosReadBodySchema = z.strictObject({});

export type InspectionsPhotosReadBody = z.infer<
  typeof inspectionsPhotosReadBodySchema
>;

export const inspectionsPhotosReadParamsSchema = z.strictObject({
  photoId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
});

export type InspectionsPhotosReadParams = z.infer<
  typeof inspectionsPhotosReadParamsSchema
>;

export const inspectionsPhotosReadQuerySchema = z.strictObject({});

export type InspectionsPhotosReadQuery = z.infer<
  typeof inspectionsPhotosReadQuerySchema
>;

export const inspectionsPhotosReadResponseSchema = z.unknown();

export type InspectionsPhotosReadResponse = z.infer<
  typeof inspectionsPhotosReadResponseSchema
>;

export const inspectionsPhotosUploadBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  inspectionDate: z
    .string()
    .regex(
      new RegExp(
        "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    ),
  requestId: z.string().min(1).max(255),
});

export type InspectionsPhotosUploadBody = z.infer<
  typeof inspectionsPhotosUploadBodySchema
>;

export const inspectionsPhotosUploadParamsSchema = z.strictObject({});

export type InspectionsPhotosUploadParams = z.infer<
  typeof inspectionsPhotosUploadParamsSchema
>;

export const inspectionsPhotosUploadQuerySchema = z.strictObject({});

export type InspectionsPhotosUploadQuery = z.infer<
  typeof inspectionsPhotosUploadQuerySchema
>;

export const inspectionsPhotosUploadResponseSchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  storeId: rInspectionsPhotosUploadSchema0Schema,
  inspectionDate: z
    .string()
    .regex(
      new RegExp(
        "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    ),
  photoId: rInspectionsPhotosUploadSchema0Schema,
  expiresAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
      ),
    ),
});

export type InspectionsPhotosUploadResponse = z.infer<
  typeof inspectionsPhotosUploadResponseSchema
>;

export const inspectionsSheetsCreateBodySchema = z.strictObject({
  enterpriseKey: bInspectionsSheetsCreateSchema0Schema,
  storeId: bInspectionsSheetsCreateSchema1Schema,
  inspectionDate: bInspectionsSheetsCreateSchema2Schema,
  templateId: bInspectionsSheetsCreateSchema1Schema,
  requestId: bInspectionsSheetsCreateSchema3Schema,
  employeeUid: bInspectionsSheetsCreateSchema4Schema.optional(),
  departmentId: bInspectionsSheetsCreateSchema5Schema.optional(),
});

export type InspectionsSheetsCreateBody = z.infer<
  typeof inspectionsSheetsCreateBodySchema
>;

export const inspectionsSheetsCreateParamsSchema = z.strictObject({});

export type InspectionsSheetsCreateParams = z.infer<
  typeof inspectionsSheetsCreateParamsSchema
>;

export const inspectionsSheetsCreateQuerySchema = z.strictObject({});

export type InspectionsSheetsCreateQuery = z.infer<
  typeof inspectionsSheetsCreateQuerySchema
>;

export const inspectionsSheetsCreateResponseSchema = z.strictObject({
  sheetId: rInspectionsSheetsCreateSchema0Schema,
  templateVersionId: rInspectionsSheetsCreateSchema0Schema,
  sheetRevision: z.number().int().min(1).max(9007199254740991),
  status: z.enum(["active", "voided"]),
});

export type InspectionsSheetsCreateResponse = z.infer<
  typeof inspectionsSheetsCreateResponseSchema
>;

export const inspectionsSheetsReadBodySchema = z.strictObject({});

export type InspectionsSheetsReadBody = z.infer<
  typeof inspectionsSheetsReadBodySchema
>;

export const inspectionsSheetsReadParamsSchema = z.strictObject({
  sheetId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
});

export type InspectionsSheetsReadParams = z.infer<
  typeof inspectionsSheetsReadParamsSchema
>;

export const inspectionsSheetsReadQuerySchema = z.strictObject({
  cursor: z.string().min(1).max(4096).optional(),
  limit: z.number().int().min(1).max(50).optional(),
});

export type InspectionsSheetsReadQuery = z.infer<
  typeof inspectionsSheetsReadQuerySchema
>;

export const inspectionsSheetsReadResponseSchema = z.strictObject({
  sheetId: rInspectionsSheetsReadSchema0Schema,
  templateVersionId: rInspectionsSheetsReadSchema0Schema,
  sheetRevision: rInspectionsSheetsReadSchema1Schema,
  templateId: rInspectionsSheetsReadSchema0Schema,
  templateTitle: z.string().max(120),
  targetType: z.enum(["store", "employee", "department"]),
  targetId: rInspectionsSheetsReadSchema0Schema,
  targetName: z.string().min(1).max(255),
  progress: z.enum(["unfilled", "incomplete", "complete"]),
  scoreSummary: z
    .strictObject({
      earnedTenths: z.number().int().min(0).max(2400000000),
      maxTenths: z.number().int().min(0).max(2400000000),
      scoredCount: z.number().int().min(0).max(2400),
      scoreCount: z.number().int().min(1).max(2400),
      rate: z.union([z.number().min(0).max(1), z.null()]),
    })
    .optional(),
  enterpriseKey: z.string().min(1).max(128),
  storeId: rInspectionsSheetsReadSchema0Schema,
  inspectionDate: z
    .string()
    .regex(
      new RegExp(
        "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    ),
  questions: z.array(rInspectionsSheetsReadSchema2Schema).max(50),
  missingRequired: z.array(rInspectionsSheetsReadSchema10Schema).max(600),
  missingRequiredCount: z.number().int().min(0).max(2400),
  nextCursor: z.union([z.string().min(1).max(4096), z.null()]),
});

export type InspectionsSheetsReadResponse = z.infer<
  typeof inspectionsSheetsReadResponseSchema
>;

export const inspectionsSheetsReplaceBodySchema = z.strictObject({
  sourceTemplateVersionId: bInspectionsSheetsReplaceSchema0Schema,
  targetTemplateVersionId: bInspectionsSheetsReplaceSchema0Schema,
  expectedActiveRevision: bInspectionsSheetsReplaceSchema1Schema,
  expectedSheetRevision: bInspectionsSheetsReplaceSchema1Schema,
  requestId: bInspectionsSheetsReplaceSchema2Schema,
});

export type InspectionsSheetsReplaceBody = z.infer<
  typeof inspectionsSheetsReplaceBodySchema
>;

export const inspectionsSheetsReplaceParamsSchema = z.strictObject({
  sheetId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
});

export type InspectionsSheetsReplaceParams = z.infer<
  typeof inspectionsSheetsReplaceParamsSchema
>;

export const inspectionsSheetsReplaceQuerySchema = z.strictObject({});

export type InspectionsSheetsReplaceQuery = z.infer<
  typeof inspectionsSheetsReplaceQuerySchema
>;

export const inspectionsSheetsReplaceResponseSchema = z.strictObject({
  sheetId: rInspectionsSheetsReplaceSchema0Schema,
  templateVersionId: rInspectionsSheetsReplaceSchema0Schema,
  sheetRevision: z.number().int().min(1).max(9007199254740991),
  progress: z.enum(["unfilled", "incomplete", "complete"]),
  scoreSummary: z
    .strictObject({
      earnedTenths: z.number().int().min(0).max(2400000000),
      maxTenths: z.number().int().min(0).max(2400000000),
      scoredCount: z.number().int().min(0).max(2400),
      scoreCount: z.number().int().min(1).max(2400),
      rate: z.union([z.number().min(0).max(1), z.null()]),
    })
    .optional(),
  missingRequiredCount: z.number().int().min(0).max(2400),
  missingRequired: z.array(rInspectionsSheetsReplaceSchema1Schema).max(20),
});

export type InspectionsSheetsReplaceResponse = z.infer<
  typeof inspectionsSheetsReplaceResponseSchema
>;

export const inspectionsSheetsReplacementBodySchema = z.strictObject({});

export type InspectionsSheetsReplacementBody = z.infer<
  typeof inspectionsSheetsReplacementBodySchema
>;

export const inspectionsSheetsReplacementParamsSchema = z.strictObject({
  sheetId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
});

export type InspectionsSheetsReplacementParams = z.infer<
  typeof inspectionsSheetsReplacementParamsSchema
>;

export const inspectionsSheetsReplacementQuerySchema = z.strictObject({
  includeTitles: z.literal("true").optional(),
});

export type InspectionsSheetsReplacementQuery = z.infer<
  typeof inspectionsSheetsReplacementQuerySchema
>;

export const inspectionsSheetsReplacementResponseSchema = z.strictObject({
  sheetId: rInspectionsSheetsReplacementSchema0Schema,
  sourceTemplateVersionId: rInspectionsSheetsReplacementSchema0Schema,
  targetTemplateVersionId: rInspectionsSheetsReplacementSchema0Schema,
  expectedActiveRevision: rInspectionsSheetsReplacementSchema1Schema,
  expectedSheetRevision: rInspectionsSheetsReplacementSchema1Schema,
  retainedQuestionIds: rInspectionsSheetsReplacementSchema2Schema,
  clearedQuestionIds: rInspectionsSheetsReplacementSchema2Schema,
  addedQuestionIds: rInspectionsSheetsReplacementSchema2Schema,
  removedQuestionIds: rInspectionsSheetsReplacementSchema2Schema,
  questionTitles: z
    .array(rInspectionsSheetsReplacementSchema3Schema)
    .max(400)
    .optional(),
});

export type InspectionsSheetsReplacementResponse = z.infer<
  typeof inspectionsSheetsReplacementResponseSchema
>;

export const inspectionsSheetsVoidBodySchema = z.strictObject({
  expectedSheetRevision: bInspectionsSheetsVoidSchema0Schema,
  requestId: bInspectionsSheetsVoidSchema1Schema,
});

export type InspectionsSheetsVoidBody = z.infer<
  typeof inspectionsSheetsVoidBodySchema
>;

export const inspectionsSheetsVoidParamsSchema = z.strictObject({
  sheetId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
});

export type InspectionsSheetsVoidParams = z.infer<
  typeof inspectionsSheetsVoidParamsSchema
>;

export const inspectionsSheetsVoidQuerySchema = z.strictObject({});

export type InspectionsSheetsVoidQuery = z.infer<
  typeof inspectionsSheetsVoidQuerySchema
>;

export const inspectionsSheetsVoidResponseSchema = z.strictObject({
  sheetId: rInspectionsSheetsVoidSchema0Schema,
  templateVersionId: rInspectionsSheetsVoidSchema0Schema,
  sheetRevision: z.number().int().min(1).max(9007199254740991),
  status: z.enum(["active", "voided"]),
});

export type InspectionsSheetsVoidResponse = z.infer<
  typeof inspectionsSheetsVoidResponseSchema
>;

export const inspectionsTemplatesActivateBodySchema = z.strictObject({
  enterpriseKey: bInspectionsTemplatesActivateSchema0Schema,
  expectedDraftRevision: bInspectionsTemplatesActivateSchema1Schema,
});

export type InspectionsTemplatesActivateBody = z.infer<
  typeof inspectionsTemplatesActivateBodySchema
>;

export const inspectionsTemplatesActivateParamsSchema = z.strictObject({
  templateId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
});

export type InspectionsTemplatesActivateParams = z.infer<
  typeof inspectionsTemplatesActivateParamsSchema
>;

export const inspectionsTemplatesActivateQuerySchema = z.strictObject({});

export type InspectionsTemplatesActivateQuery = z.infer<
  typeof inspectionsTemplatesActivateQuerySchema
>;

export const inspectionsTemplatesActivateResponseSchema = z.strictObject({
  templateId: rInspectionsTemplatesActivateSchema0Schema,
  draftRevision: rInspectionsTemplatesActivateSchema1Schema,
  activeTemplateVersionId: z.union([
    rInspectionsTemplatesActivateSchema0Schema,
    z.null(),
  ]),
  activeRevision: z.union([
    rInspectionsTemplatesActivateSchema1Schema,
    z.null(),
  ]),
});

export type InspectionsTemplatesActivateResponse = z.infer<
  typeof inspectionsTemplatesActivateResponseSchema
>;

export const inspectionsTemplatesCreateBodySchema = z.strictObject({
  templateId: bInspectionsTemplatesCreateSchema0Schema,
  enterpriseKey: bInspectionsTemplatesCreateSchema1Schema,
  definition: bInspectionsTemplatesCreateSchema2Schema,
});

export type InspectionsTemplatesCreateBody = z.infer<
  typeof inspectionsTemplatesCreateBodySchema
>;

export const inspectionsTemplatesCreateParamsSchema = z.strictObject({});

export type InspectionsTemplatesCreateParams = z.infer<
  typeof inspectionsTemplatesCreateParamsSchema
>;

export const inspectionsTemplatesCreateQuerySchema = z.strictObject({});

export type InspectionsTemplatesCreateQuery = z.infer<
  typeof inspectionsTemplatesCreateQuerySchema
>;

export const inspectionsTemplatesCreateResponseSchema = z.strictObject({
  templateId: rInspectionsTemplatesCreateSchema0Schema,
  draftRevision: rInspectionsTemplatesCreateSchema1Schema,
  activeTemplateVersionId: z.union([
    rInspectionsTemplatesCreateSchema0Schema,
    z.null(),
  ]),
  activeRevision: z.union([rInspectionsTemplatesCreateSchema1Schema, z.null()]),
});

export type InspectionsTemplatesCreateResponse = z.infer<
  typeof inspectionsTemplatesCreateResponseSchema
>;

export const inspectionsTemplatesCreateActiveBodySchema = z.strictObject({
  templateId: bInspectionsTemplatesCreateActiveSchema0Schema,
  enterpriseKey: bInspectionsTemplatesCreateActiveSchema1Schema,
  definition: bInspectionsTemplatesCreateActiveSchema2Schema,
});

export type InspectionsTemplatesCreateActiveBody = z.infer<
  typeof inspectionsTemplatesCreateActiveBodySchema
>;

export const inspectionsTemplatesCreateActiveParamsSchema = z.strictObject({});

export type InspectionsTemplatesCreateActiveParams = z.infer<
  typeof inspectionsTemplatesCreateActiveParamsSchema
>;

export const inspectionsTemplatesCreateActiveQuerySchema = z.strictObject({});

export type InspectionsTemplatesCreateActiveQuery = z.infer<
  typeof inspectionsTemplatesCreateActiveQuerySchema
>;

export const inspectionsTemplatesCreateActiveResponseSchema = z.strictObject({
  templateId: rInspectionsTemplatesCreateActiveSchema0Schema,
  draftRevision: rInspectionsTemplatesCreateActiveSchema1Schema,
  activeTemplateVersionId: z.union([
    rInspectionsTemplatesCreateActiveSchema0Schema,
    z.null(),
  ]),
  activeRevision: z.union([
    rInspectionsTemplatesCreateActiveSchema1Schema,
    z.null(),
  ]),
});

export type InspectionsTemplatesCreateActiveResponse = z.infer<
  typeof inspectionsTemplatesCreateActiveResponseSchema
>;

export const inspectionsTemplatesDeactivateBodySchema = z.strictObject({
  enterpriseKey: bInspectionsTemplatesDeactivateSchema0Schema,
  expectedDraftRevision: bInspectionsTemplatesDeactivateSchema1Schema,
});

export type InspectionsTemplatesDeactivateBody = z.infer<
  typeof inspectionsTemplatesDeactivateBodySchema
>;

export const inspectionsTemplatesDeactivateParamsSchema = z.strictObject({
  templateId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
});

export type InspectionsTemplatesDeactivateParams = z.infer<
  typeof inspectionsTemplatesDeactivateParamsSchema
>;

export const inspectionsTemplatesDeactivateQuerySchema = z.strictObject({});

export type InspectionsTemplatesDeactivateQuery = z.infer<
  typeof inspectionsTemplatesDeactivateQuerySchema
>;

export const inspectionsTemplatesDeactivateResponseSchema = z.strictObject({
  templateId: rInspectionsTemplatesDeactivateSchema0Schema,
  draftRevision: rInspectionsTemplatesDeactivateSchema1Schema,
  activeTemplateVersionId: z.union([
    rInspectionsTemplatesDeactivateSchema0Schema,
    z.null(),
  ]),
  activeRevision: z.union([
    rInspectionsTemplatesDeactivateSchema1Schema,
    z.null(),
  ]),
});

export type InspectionsTemplatesDeactivateResponse = z.infer<
  typeof inspectionsTemplatesDeactivateResponseSchema
>;

export const inspectionsTemplatesListBodySchema = z.strictObject({});

export type InspectionsTemplatesListBody = z.infer<
  typeof inspectionsTemplatesListBodySchema
>;

export const inspectionsTemplatesListParamsSchema = z.strictObject({});

export type InspectionsTemplatesListParams = z.infer<
  typeof inspectionsTemplatesListParamsSchema
>;

export const inspectionsTemplatesListQuerySchema = z.strictObject({
  cursor: z.string().min(1).max(4096).optional(),
  limit: z.number().int().min(1).max(50).optional(),
  enterpriseKey: z.string().min(1).max(128),
});

export type InspectionsTemplatesListQuery = z.infer<
  typeof inspectionsTemplatesListQuerySchema
>;

export const inspectionsTemplatesListResponseSchema = z.strictObject({
  items: z.array(rInspectionsTemplatesListSchema0Schema).max(50),
  nextCursor: z.union([z.string().min(1).max(4096), z.null()]),
});

export type InspectionsTemplatesListResponse = z.infer<
  typeof inspectionsTemplatesListResponseSchema
>;

export const inspectionsTemplatesPreviewBodySchema = z.strictObject({});

export type InspectionsTemplatesPreviewBody = z.infer<
  typeof inspectionsTemplatesPreviewBodySchema
>;

export const inspectionsTemplatesPreviewParamsSchema = z.strictObject({
  templateId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
});

export type InspectionsTemplatesPreviewParams = z.infer<
  typeof inspectionsTemplatesPreviewParamsSchema
>;

export const inspectionsTemplatesPreviewQuerySchema = z.strictObject({
  cursor: z.string().min(1).max(4096).optional(),
  limit: z.number().int().min(1).max(50).optional(),
  enterpriseKey: z.string().min(1).max(128),
});

export type InspectionsTemplatesPreviewQuery = z.infer<
  typeof inspectionsTemplatesPreviewQuerySchema
>;

export const inspectionsTemplatesPreviewResponseSchema = z.strictObject({
  templateId: rInspectionsTemplatesPreviewSchema0Schema,
  draftRevision: rInspectionsTemplatesPreviewSchema1Schema,
  activeTemplateVersionId: z.union([
    rInspectionsTemplatesPreviewSchema0Schema,
    z.null(),
  ]),
  activeRevision: z.union([
    rInspectionsTemplatesPreviewSchema1Schema,
    z.null(),
  ]),
  draft: z.strictObject({
    templateId: rInspectionsTemplatesPreviewSchema0Schema,
    draftRevision: rInspectionsTemplatesPreviewSchema1Schema,
    title: rInspectionsTemplatesPreviewSchema2Schema,
    targetType: z
      .union([z.enum(["store", "employee", "department"]), z.null()])
      .optional(),
    storeIds: z.array(rInspectionsTemplatesPreviewSchema0Schema).max(200),
    questions: z.array(rInspectionsTemplatesPreviewSchema3Schema).max(50),
  }),
  issues: z.array(
    z.strictObject({
      field: z
        .string()
        .min(1)
        .max(255)
        .regex(new RegExp("^[A-Za-z0-9_.[\\]-]+$")),
      message: z.string().min(1).max(500),
    }),
  ),
  staticMaxTenths: z.union([z.number().int().min(0).max(2400000000), z.null()]),
  nextCursor: z.union([z.string().min(1).max(4096), z.null()]),
});

export type InspectionsTemplatesPreviewResponse = z.infer<
  typeof inspectionsTemplatesPreviewResponseSchema
>;

export const inspectionsTemplatesSaveBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  expectedDraftRevision: z.number().int().min(1).max(9007199254740991),
  definition: z.strictObject({
    title: bInspectionsTemplatesSaveSchema0Schema,
    targetType: bInspectionsTemplatesSaveSchema1Schema.optional(),
    storeIds: bInspectionsTemplatesSaveSchema2Schema,
    questions: bInspectionsTemplatesSaveSchema4Schema,
  }),
});

export type InspectionsTemplatesSaveBody = z.infer<
  typeof inspectionsTemplatesSaveBodySchema
>;

export const inspectionsTemplatesSaveParamsSchema = z.strictObject({
  templateId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
});

export type InspectionsTemplatesSaveParams = z.infer<
  typeof inspectionsTemplatesSaveParamsSchema
>;

export const inspectionsTemplatesSaveQuerySchema = z.strictObject({});

export type InspectionsTemplatesSaveQuery = z.infer<
  typeof inspectionsTemplatesSaveQuerySchema
>;

export const inspectionsTemplatesSaveResponseSchema = z.strictObject({
  templateId: rInspectionsTemplatesSaveSchema0Schema,
  draftRevision: rInspectionsTemplatesSaveSchema1Schema,
  activeTemplateVersionId: z.union([
    rInspectionsTemplatesSaveSchema0Schema,
    z.null(),
  ]),
  activeRevision: z.union([rInspectionsTemplatesSaveSchema1Schema, z.null()]),
});

export type InspectionsTemplatesSaveResponse = z.infer<
  typeof inspectionsTemplatesSaveResponseSchema
>;

export const ledgerContextBodySchema = z.strictObject({});

export type LedgerContextBody = z.infer<typeof ledgerContextBodySchema>;

export const ledgerContextParamsSchema = z.strictObject({});

export type LedgerContextParams = z.infer<typeof ledgerContextParamsSchema>;

export const ledgerContextQuerySchema = z.strictObject({
  includeStores: z.literal("1").optional(),
});

export type LedgerContextQuery = z.infer<typeof ledgerContextQuerySchema>;

export const ledgerContextResponseSchema = z.strictObject({
  identity: z.strictObject({
    userAccountId: z.string().min(1),
    orgId: z.string().min(1),
    displayName: z.string().min(1),
    organizationName: z.string().min(1),
  }),
  storeNames: z.array(z.string()).optional(),
  csrfToken: z.string().min(1),
  limits: z.strictObject({
    files: z.number().int().min(0).max(9007199254740991),
    bytes: z.number().int().min(0).max(9007199254740991),
    stores: z.number().int().min(0).max(9007199254740991),
    dates: z.number().int().min(0).max(9007199254740991),
    pageSize: z.number().int().max(9007199254740991).gt(0),
    deadlineMs: z.number().int().min(0).max(9007199254740991),
    retentionMs: z.number().int().min(0).max(9007199254740991),
  }),
});

export type LedgerContextResponse = z.infer<typeof ledgerContextResponseSchema>;

export const ledgerCoverageBodySchema = z.strictObject({
  scope: z
    .strictObject({
      storeNames: z.array(bLedgerCoverageSchema0Schema).optional(),
      dates: z.array(bLedgerCoverageSchema1Schema).optional(),
      startDate: bLedgerCoverageSchema1Schema.optional(),
      endDate: bLedgerCoverageSchema1Schema.optional(),
    })
    .optional(),
  selection: z
    .array(
      z.strictObject({
        storeName: bLedgerCoverageSchema0Schema,
        purchaseDate: bLedgerCoverageSchema1Schema,
      }),
    )
    .optional(),
  cursor: z.string().optional(),
});

export type LedgerCoverageBody = z.infer<typeof ledgerCoverageBodySchema>;

export const ledgerCoverageParamsSchema = z.strictObject({});

export type LedgerCoverageParams = z.infer<typeof ledgerCoverageParamsSchema>;

export const ledgerCoverageQuerySchema = z.strictObject({});

export type LedgerCoverageQuery = z.infer<typeof ledgerCoverageQuerySchema>;

export const ledgerCoverageResponseSchema = z.strictObject({
  partitions: z.array(
    z.strictObject({
      storeName: z.string().min(1),
      purchaseDate: z.string().min(1),
      status: z.enum(["ready", "pending", "stale", "missing"]),
      byteSize: z.union([
        z.number().int().max(9007199254740991).gt(0),
        z.null(),
      ]),
    }),
  ),
  nextCursor: z.union([z.string(), z.null()]),
});

export type LedgerCoverageResponse = z.infer<
  typeof ledgerCoverageResponseSchema
>;

export const ledgerDownloadsBodySchema = z.strictObject({
  selection: z.array(
    z.strictObject({
      storeName: z.string().min(1).max(512),
      purchaseDate: z
        .string()
        .regex(
          new RegExp(
            "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
          ),
        ),
    }),
  ),
  idempotencyKey: z.string().min(1).max(255),
});

export type LedgerDownloadsBody = z.infer<typeof ledgerDownloadsBodySchema>;

export const ledgerDownloadsParamsSchema = z.strictObject({});

export type LedgerDownloadsParams = z.infer<typeof ledgerDownloadsParamsSchema>;

export const ledgerDownloadsQuerySchema = z.strictObject({});

export type LedgerDownloadsQuery = z.infer<typeof ledgerDownloadsQuerySchema>;

export const ledgerDownloadsResponseSchema = z.strictObject({
  requestId: z.string().min(1),
  status: z.string().min(1),
});

export type LedgerDownloadsResponse = z.infer<
  typeof ledgerDownloadsResponseSchema
>;

export const ledgerPdfBodySchema = z.strictObject({});

export type LedgerPdfBody = z.infer<typeof ledgerPdfBodySchema>;

export const ledgerPdfParamsSchema = z.strictObject({});

export type LedgerPdfParams = z.infer<typeof ledgerPdfParamsSchema>;

export const ledgerPdfQuerySchema = z.strictObject({
  storeName: z.string().min(1).max(512),
  purchaseDate: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    ),
  disposition: z.enum(["inline", "attachment"]),
});

export type LedgerPdfQuery = z.infer<typeof ledgerPdfQuerySchema>;

export const ledgerPdfResponseSchema = z.unknown();

export type LedgerPdfResponse = z.infer<typeof ledgerPdfResponseSchema>;

export const ledgerRequestsDownloadUrlBodySchema = z.strictObject({});

export type LedgerRequestsDownloadUrlBody = z.infer<
  typeof ledgerRequestsDownloadUrlBodySchema
>;

export const ledgerRequestsDownloadUrlParamsSchema = z.strictObject({
  requestId: z.string().min(1).max(128),
});

export type LedgerRequestsDownloadUrlParams = z.infer<
  typeof ledgerRequestsDownloadUrlParamsSchema
>;

export const ledgerRequestsDownloadUrlQuerySchema = z.strictObject({});

export type LedgerRequestsDownloadUrlQuery = z.infer<
  typeof ledgerRequestsDownloadUrlQuerySchema
>;

export const ledgerRequestsDownloadUrlResponseSchema = z.strictObject({
  requestId: z.string().min(1),
  downloadUrl: z.string(),
  expiresAt: z.string().min(1),
});

export type LedgerRequestsDownloadUrlResponse = z.infer<
  typeof ledgerRequestsDownloadUrlResponseSchema
>;

export const ledgerRequestsReadBodySchema = z.strictObject({});

export type LedgerRequestsReadBody = z.infer<
  typeof ledgerRequestsReadBodySchema
>;

export const ledgerRequestsReadParamsSchema = z.strictObject({
  requestId: z.string().min(1).max(128),
});

export type LedgerRequestsReadParams = z.infer<
  typeof ledgerRequestsReadParamsSchema
>;

export const ledgerRequestsReadQuerySchema = z.strictObject({
  cursor: z.string().optional(),
});

export type LedgerRequestsReadQuery = z.infer<
  typeof ledgerRequestsReadQuerySchema
>;

export const ledgerRequestsReadResponseSchema = z.strictObject({
  requestId: z.string().min(1),
  status: z.string().min(1),
  errorCode: z.string().min(1).optional(),
  partitions: z.array(
    z.strictObject({
      storeName: z.string().min(1),
      purchaseDate: z.string().min(1),
      status: z.string().min(1),
    }),
  ),
  nextCursor: z.union([z.string(), z.null()]),
});

export type LedgerRequestsReadResponse = z.infer<
  typeof ledgerRequestsReadResponseSchema
>;

export const orgSkillsCreateBodySchema = z.strictObject({});

export type OrgSkillsCreateBody = z.infer<typeof orgSkillsCreateBodySchema>;

export const orgSkillsCreateParamsSchema = z.strictObject({});

export type OrgSkillsCreateParams = z.infer<typeof orgSkillsCreateParamsSchema>;

export const orgSkillsCreateQuerySchema = z.strictObject({});

export type OrgSkillsCreateQuery = z.infer<typeof orgSkillsCreateQuerySchema>;

export const orgSkillsCreateResponseSchema = z.strictObject({
  skill: z.strictObject({
    id: rOrgSkillsCreateSchema0Schema,
    revision: rOrgSkillsCreateSchema0Schema,
    name: z.string().min(1),
    description: z.string(),
    source: z.enum(["organization", "official"]),
    publisher: z.string(),
    updatedAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
    size: z.number().int().min(0).max(9007199254740991),
    sha256: z.string().regex(new RegExp("^[a-f0-9]{64}$")),
    canManage: z.boolean(),
  }),
});

export type OrgSkillsCreateResponse = z.infer<
  typeof orgSkillsCreateResponseSchema
>;

export const orgSkillsDownloadBodySchema = z.strictObject({});

export type OrgSkillsDownloadBody = z.infer<typeof orgSkillsDownloadBodySchema>;

export const orgSkillsDownloadParamsSchema = z.strictObject({
  id: z.string().min(1).max(128),
});

export type OrgSkillsDownloadParams = z.infer<
  typeof orgSkillsDownloadParamsSchema
>;

export const orgSkillsDownloadQuerySchema = z.strictObject({});

export type OrgSkillsDownloadQuery = z.infer<
  typeof orgSkillsDownloadQuerySchema
>;

export const orgSkillsDownloadResponseSchema = z.unknown();

export type OrgSkillsDownloadResponse = z.infer<
  typeof orgSkillsDownloadResponseSchema
>;

export const orgSkillsListBodySchema = z.strictObject({});

export type OrgSkillsListBody = z.infer<typeof orgSkillsListBodySchema>;

export const orgSkillsListParamsSchema = z.strictObject({});

export type OrgSkillsListParams = z.infer<typeof orgSkillsListParamsSchema>;

export const orgSkillsListQuerySchema = z.strictObject({
  q: z.string().max(200).optional(),
});

export type OrgSkillsListQuery = z.infer<typeof orgSkillsListQuerySchema>;

export const orgSkillsListResponseSchema = z.strictObject({
  skills: z.array(
    z.strictObject({
      id: rOrgSkillsListSchema0Schema,
      revision: rOrgSkillsListSchema0Schema,
      name: z.string().min(1),
      description: z.string(),
      source: z.enum(["organization", "official"]),
      publisher: z.string(),
      updatedAt: z
        .string()
        .regex(
          new RegExp(
            "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
          ),
        ),
      size: z.number().int().min(0).max(9007199254740991),
      sha256: z.string().regex(new RegExp("^[a-f0-9]{64}$")),
      canManage: z.boolean(),
    }),
  ),
});

export type OrgSkillsListResponse = z.infer<typeof orgSkillsListResponseSchema>;

export const orgSkillsRemoveBodySchema = z.strictObject({});

export type OrgSkillsRemoveBody = z.infer<typeof orgSkillsRemoveBodySchema>;

export const orgSkillsRemoveParamsSchema = z.strictObject({
  id: z.string().min(1).max(128),
});

export type OrgSkillsRemoveParams = z.infer<typeof orgSkillsRemoveParamsSchema>;

export const orgSkillsRemoveQuerySchema = z.strictObject({
  revision: z.string().min(1).max(128),
});

export type OrgSkillsRemoveQuery = z.infer<typeof orgSkillsRemoveQuerySchema>;

export const orgSkillsRemoveResponseSchema = z.strictObject({
  removed: z.literal(true),
});

export type OrgSkillsRemoveResponse = z.infer<
  typeof orgSkillsRemoveResponseSchema
>;

export const orgSkillsReplaceBodySchema = z.strictObject({});

export type OrgSkillsReplaceBody = z.infer<typeof orgSkillsReplaceBodySchema>;

export const orgSkillsReplaceParamsSchema = z.strictObject({
  id: z.string().min(1).max(128),
});

export type OrgSkillsReplaceParams = z.infer<
  typeof orgSkillsReplaceParamsSchema
>;

export const orgSkillsReplaceQuerySchema = z.strictObject({
  revision: z.string().min(1).max(128),
});

export type OrgSkillsReplaceQuery = z.infer<typeof orgSkillsReplaceQuerySchema>;

export const orgSkillsReplaceResponseSchema = z.strictObject({
  skill: z.strictObject({
    id: rOrgSkillsReplaceSchema0Schema,
    revision: rOrgSkillsReplaceSchema0Schema,
    name: z.string().min(1),
    description: z.string(),
    source: z.enum(["organization", "official"]),
    publisher: z.string(),
    updatedAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
    size: z.number().int().min(0).max(9007199254740991),
    sha256: z.string().regex(new RegExp("^[a-f0-9]{64}$")),
    canManage: z.boolean(),
  }),
});

export type OrgSkillsReplaceResponse = z.infer<
  typeof orgSkillsReplaceResponseSchema
>;

export const passwordSetupCompleteBodySchema = z.strictObject({
  password: z.string(),
  passwordConfirmation: z.string(),
});

export type PasswordSetupCompleteBody = z.infer<
  typeof passwordSetupCompleteBodySchema
>;

export const passwordSetupCompleteParamsSchema = z.strictObject({});

export type PasswordSetupCompleteParams = z.infer<
  typeof passwordSetupCompleteParamsSchema
>;

export const passwordSetupCompleteQuerySchema = z.strictObject({});

export type PasswordSetupCompleteQuery = z.infer<
  typeof passwordSetupCompleteQuerySchema
>;

export const passwordSetupCompleteResponseSchema = z.strictObject({
  ok: z.literal(true),
});

export type PasswordSetupCompleteResponse = z.infer<
  typeof passwordSetupCompleteResponseSchema
>;

export const passwordSetupExchangeBodySchema = z.strictObject({
  token: z.string().min(1).max(256),
});

export type PasswordSetupExchangeBody = z.infer<
  typeof passwordSetupExchangeBodySchema
>;

export const passwordSetupExchangeParamsSchema = z.strictObject({});

export type PasswordSetupExchangeParams = z.infer<
  typeof passwordSetupExchangeParamsSchema
>;

export const passwordSetupExchangeQuerySchema = z.strictObject({});

export type PasswordSetupExchangeQuery = z.infer<
  typeof passwordSetupExchangeQuerySchema
>;

export const passwordSetupExchangeResponseSchema = z.strictObject({
  ok: z.literal(true),
});

export type PasswordSetupExchangeResponse = z.infer<
  typeof passwordSetupExchangeResponseSchema
>;

export const passwordSetupSessionBodySchema = z.strictObject({});

export type PasswordSetupSessionBody = z.infer<
  typeof passwordSetupSessionBodySchema
>;

export const passwordSetupSessionParamsSchema = z.strictObject({});

export type PasswordSetupSessionParams = z.infer<
  typeof passwordSetupSessionParamsSchema
>;

export const passwordSetupSessionQuerySchema = z.strictObject({});

export type PasswordSetupSessionQuery = z.infer<
  typeof passwordSetupSessionQuerySchema
>;

export const passwordSetupSessionResponseSchema = z.strictObject({
  account: z.strictObject({
    displayName: z.string(),
    email: z.string(),
    organizationName: z.string(),
    role: z.enum(["admin", "employee"]),
  }),
  csrfToken: z.string(),
});

export type PasswordSetupSessionResponse = z.infer<
  typeof passwordSetupSessionResponseSchema
>;

export const permissionsAccountsListBodySchema = z.strictObject({});

export type PermissionsAccountsListBody = z.infer<
  typeof permissionsAccountsListBodySchema
>;

export const permissionsAccountsListParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type PermissionsAccountsListParams = z.infer<
  typeof permissionsAccountsListParamsSchema
>;

export const permissionsAccountsListQuerySchema = z.strictObject({
  includeInspection: z.enum(["true", "false"]).optional(),
  includeStoreProfiles: z.enum(["true", "false"]).optional(),
});

export type PermissionsAccountsListQuery = z.infer<
  typeof permissionsAccountsListQuerySchema
>;

export const permissionsAccountsListResponseSchema = z.strictObject({
  accounts: z.array(
    z.strictObject({
      orgId: z.string(),
      userAccountId: z.string(),
      role: z.enum(["admin", "employee"]),
      disabled: z.boolean(),
      clearance: z.number().int().min(-9007199254740991).max(9007199254740991),
      mode: z.enum(["enabled", "suspended"]),
      authorizationVersion: z.string(),
      categories: z.array(
        z.strictObject({
          id: z.string(),
          key: z.string().optional(),
          kind: z.enum(["fixed", "evidence"]),
          confidentialityLevel: z.union([
            z.number().int().min(-9007199254740991).max(9007199254740991),
            z.null(),
          ]),
          ownerships: z.array(rPermissionsAccountsListSchema0Schema),
          requiredDimensionIds: z.array(z.string()),
        }),
      ),
      grants: z.array(
        z.strictObject({
          id: z.string(),
          orgId: z.string(),
          enterpriseKey: z.string(),
          categoryIds: z.array(z.string()),
          ownership: rPermissionsAccountsListSchema0Schema,
          stores: rPermissionsAccountsListSchema1Schema.optional(),
          dimensions: z
            .object({})
            .catchall(rPermissionsAccountsListSchema1Schema),
        }),
      ),
      inspectionPermissions: z
        .array(
          z.strictObject({
            enterpriseKey: z.string().min(1).max(128),
            readStores: z.union([
              z.strictObject({
                kind: z.literal("all"),
              }),
              z.strictObject({
                kind: z.literal("fixed"),
                storeIds: rPermissionsAccountsListSchema3Schema,
              }),
            ]),
            writeStoreIds: rPermissionsAccountsListSchema3Schema,
            manageTemplates: z.boolean(),
          }),
        )
        .optional(),
      storeProfilePermissions: z
        .array(
          z.strictObject({
            enterpriseKey: z.string().min(1).max(128),
            readStores: z.union([
              z.strictObject({
                kind: z.literal("all"),
              }),
              z.strictObject({
                kind: z.literal("fixed"),
                storeIds: rPermissionsAccountsListSchema3Schema,
              }),
            ]),
            writeStoreIds: rPermissionsAccountsListSchema3Schema,
          }),
        )
        .optional(),
      displayName: z.string(),
      email: z.string(),
      id: z.string(),
    }),
  ),
});

export type PermissionsAccountsListResponse = z.infer<
  typeof permissionsAccountsListResponseSchema
>;

export const permissionsAccountsReadBodySchema = z.strictObject({});

export type PermissionsAccountsReadBody = z.infer<
  typeof permissionsAccountsReadBodySchema
>;

export const permissionsAccountsReadParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
  userAccountId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type PermissionsAccountsReadParams = z.infer<
  typeof permissionsAccountsReadParamsSchema
>;

export const permissionsAccountsReadQuerySchema = z.strictObject({
  includeInspection: z.enum(["true", "false"]).optional(),
  includeStoreProfiles: z.enum(["true", "false"]).optional(),
});

export type PermissionsAccountsReadQuery = z.infer<
  typeof permissionsAccountsReadQuerySchema
>;

export const permissionsAccountsReadResponseSchema = z.strictObject({
  orgId: z.string(),
  userAccountId: z.string(),
  role: z.enum(["admin", "employee"]),
  disabled: z.boolean(),
  clearance: z.number().int().min(-9007199254740991).max(9007199254740991),
  mode: z.enum(["enabled", "suspended"]),
  authorizationVersion: z.string(),
  categories: z.array(
    z.strictObject({
      id: z.string(),
      key: z.string().optional(),
      kind: z.enum(["fixed", "evidence"]),
      confidentialityLevel: z.union([
        z.number().int().min(-9007199254740991).max(9007199254740991),
        z.null(),
      ]),
      ownerships: z.array(rPermissionsAccountsReadSchema0Schema),
      requiredDimensionIds: z.array(z.string()),
    }),
  ),
  grants: z.array(
    z.strictObject({
      id: z.string(),
      orgId: z.string(),
      enterpriseKey: z.string(),
      categoryIds: z.array(z.string()),
      ownership: rPermissionsAccountsReadSchema0Schema,
      stores: rPermissionsAccountsReadSchema1Schema.optional(),
      dimensions: z.object({}).catchall(rPermissionsAccountsReadSchema1Schema),
    }),
  ),
  inspectionPermissions: z
    .array(
      z.strictObject({
        enterpriseKey: z.string().min(1).max(128),
        readStores: z.union([
          z.strictObject({
            kind: z.literal("all"),
          }),
          z.strictObject({
            kind: z.literal("fixed"),
            storeIds: rPermissionsAccountsReadSchema3Schema,
          }),
        ]),
        writeStoreIds: rPermissionsAccountsReadSchema3Schema,
        manageTemplates: z.boolean(),
      }),
    )
    .optional(),
  storeProfilePermissions: z
    .array(
      z.strictObject({
        enterpriseKey: z.string().min(1).max(128),
        readStores: z.union([
          z.strictObject({
            kind: z.literal("all"),
          }),
          z.strictObject({
            kind: z.literal("fixed"),
            storeIds: rPermissionsAccountsReadSchema3Schema,
          }),
        ]),
        writeStoreIds: rPermissionsAccountsReadSchema3Schema,
      }),
    )
    .optional(),
});

export type PermissionsAccountsReadResponse = z.infer<
  typeof permissionsAccountsReadResponseSchema
>;

export const permissionsAccountsUpdateBodySchema = z.union([
  z.strictObject({
    expectedVersion: bPermissionsAccountsUpdateSchema0Schema,
    clearance: z.number().int().min(0).max(3),
    grants: z.array(bPermissionsAccountsUpdateSchema1Schema).max(100),
    inspectionPermissions: bPermissionsAccountsUpdateSchema10Schema.optional(),
    storeProfilePermissions:
      bPermissionsAccountsUpdateSchema14Schema.optional(),
  }),
  z.strictObject({
    expectedVersion: bPermissionsAccountsUpdateSchema0Schema,
    inspectionPermissions: bPermissionsAccountsUpdateSchema10Schema,
  }),
  z.strictObject({
    expectedVersion: bPermissionsAccountsUpdateSchema0Schema,
    storeProfilePermissions: bPermissionsAccountsUpdateSchema14Schema,
  }),
]);

export type PermissionsAccountsUpdateBody = z.infer<
  typeof permissionsAccountsUpdateBodySchema
>;

export const permissionsAccountsUpdateParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
  userAccountId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type PermissionsAccountsUpdateParams = z.infer<
  typeof permissionsAccountsUpdateParamsSchema
>;

export const permissionsAccountsUpdateQuerySchema = z.strictObject({});

export type PermissionsAccountsUpdateQuery = z.infer<
  typeof permissionsAccountsUpdateQuerySchema
>;

export const permissionsAccountsUpdateResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  value: z.strictObject({
    clearance: z.number().int().min(-9007199254740991).max(9007199254740991),
    grants: z.array(
      z.strictObject({
        id: z.string(),
        orgId: z.string(),
        enterpriseKey: z.string(),
        categoryIds: z.array(z.string()),
        ownership: z.enum(["group", "store"]),
        stores: rPermissionsAccountsUpdateSchema0Schema.optional(),
        dimensions: z
          .object({})
          .catchall(rPermissionsAccountsUpdateSchema0Schema),
      }),
    ),
    inspectionPermissions: z
      .array(
        z.strictObject({
          enterpriseKey: z.string().min(1).max(128),
          readStores: z.union([
            z.strictObject({
              kind: z.literal("all"),
            }),
            z.strictObject({
              kind: z.literal("fixed"),
              storeIds: rPermissionsAccountsUpdateSchema2Schema,
            }),
          ]),
          writeStoreIds: rPermissionsAccountsUpdateSchema2Schema,
          manageTemplates: z.boolean(),
        }),
      )
      .optional(),
    storeProfilePermissions: z
      .array(
        z.strictObject({
          enterpriseKey: z.string().min(1).max(128),
          readStores: z.union([
            z.strictObject({
              kind: z.literal("all"),
            }),
            z.strictObject({
              kind: z.literal("fixed"),
              storeIds: rPermissionsAccountsUpdateSchema2Schema,
            }),
          ]),
          writeStoreIds: rPermissionsAccountsUpdateSchema2Schema,
        }),
      )
      .optional(),
  }),
});

export type PermissionsAccountsUpdateResponse = z.infer<
  typeof permissionsAccountsUpdateResponseSchema
>;

export const permissionsCategoriesCreateBodySchema = z.strictObject({
  expectedVersion: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
  id: z.string().min(1).max(64),
  name: z.string().min(1).max(255),
  kind: z.literal("evidence").optional(),
  ownerships: z.array(bPermissionsCategoriesCreateSchema0Schema).min(1),
  requiredDimensionIds: z.array(z.string().min(1).max(64)),
  retired: z.boolean().optional(),
});

export type PermissionsCategoriesCreateBody = z.infer<
  typeof permissionsCategoriesCreateBodySchema
>;

export const permissionsCategoriesCreateParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type PermissionsCategoriesCreateParams = z.infer<
  typeof permissionsCategoriesCreateParamsSchema
>;

export const permissionsCategoriesCreateQuerySchema = z.strictObject({});

export type PermissionsCategoriesCreateQuery = z.infer<
  typeof permissionsCategoriesCreateQuerySchema
>;

export const permissionsCategoriesCreateResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  value: z.strictObject({
    orgId: z.string(),
    id: z.string(),
    key: z.union([z.string(), z.null()]),
    name: z.string(),
    kind: z.enum(["fixed", "evidence"]),
    confidentialityLevel: z.union([
      z.number().int().min(-9007199254740991).max(9007199254740991),
      z.null(),
    ]),
    allowGroup: z.boolean(),
    allowStore: z.boolean(),
    retired: z.boolean(),
    dimensions: z.array(
      z.strictObject({
        orgId: z.string(),
        categoryId: z.string(),
        dimensionId: z.string(),
      }),
    ),
  }),
});

export type PermissionsCategoriesCreateResponse = z.infer<
  typeof permissionsCategoriesCreateResponseSchema
>;

export const permissionsCategoriesInitializeBodySchema = z.strictObject({
  expectedVersion: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
});

export type PermissionsCategoriesInitializeBody = z.infer<
  typeof permissionsCategoriesInitializeBodySchema
>;

export const permissionsCategoriesInitializeParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type PermissionsCategoriesInitializeParams = z.infer<
  typeof permissionsCategoriesInitializeParamsSchema
>;

export const permissionsCategoriesInitializeQuerySchema = z.strictObject({});

export type PermissionsCategoriesInitializeQuery = z.infer<
  typeof permissionsCategoriesInitializeQuerySchema
>;

export const permissionsCategoriesInitializeResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  value: z.strictObject({
    createdCount: z.number().int().min(-9007199254740991).max(9007199254740991),
  }),
});

export type PermissionsCategoriesInitializeResponse = z.infer<
  typeof permissionsCategoriesInitializeResponseSchema
>;

export const permissionsCategoriesListBodySchema = z.strictObject({});

export type PermissionsCategoriesListBody = z.infer<
  typeof permissionsCategoriesListBodySchema
>;

export const permissionsCategoriesListParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type PermissionsCategoriesListParams = z.infer<
  typeof permissionsCategoriesListParamsSchema
>;

export const permissionsCategoriesListQuerySchema = z.strictObject({});

export type PermissionsCategoriesListQuery = z.infer<
  typeof permissionsCategoriesListQuerySchema
>;

export const permissionsCategoriesListResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  categories: z.array(
    z.strictObject({
      orgId: z.string(),
      id: z.string(),
      key: z.union([z.string(), z.null()]),
      name: z.string(),
      kind: z.enum(["fixed", "evidence"]),
      confidentialityLevel: z.union([
        z.number().int().min(-9007199254740991).max(9007199254740991),
        z.null(),
      ]),
      allowGroup: z.boolean(),
      allowStore: z.boolean(),
      retired: z.boolean(),
      dimensions: z.array(
        z.strictObject({
          orgId: z.string(),
          categoryId: z.string(),
          dimensionId: z.string(),
        }),
      ),
    }),
  ),
});

export type PermissionsCategoriesListResponse = z.infer<
  typeof permissionsCategoriesListResponseSchema
>;

export const permissionsCategoriesUpdateBodySchema = z.union([
  z.strictObject({
    expectedVersion: bPermissionsCategoriesUpdateSchema0Schema,
    name: bPermissionsCategoriesUpdateSchema1Schema,
    confidentialityLevel: z.number().int().min(0).max(3),
    retired: z.boolean().optional(),
  }),
  z.strictObject({
    expectedVersion: bPermissionsCategoriesUpdateSchema0Schema,
    name: bPermissionsCategoriesUpdateSchema1Schema,
    ownerships: z.array(bPermissionsCategoriesUpdateSchema2Schema).min(1),
    requiredDimensionIds: z.array(z.string().min(1).max(64)),
    retired: z.boolean().optional(),
  }),
]);

export type PermissionsCategoriesUpdateBody = z.infer<
  typeof permissionsCategoriesUpdateBodySchema
>;

export const permissionsCategoriesUpdateParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
  id: z.string().min(1).max(64),
});

export type PermissionsCategoriesUpdateParams = z.infer<
  typeof permissionsCategoriesUpdateParamsSchema
>;

export const permissionsCategoriesUpdateQuerySchema = z.strictObject({});

export type PermissionsCategoriesUpdateQuery = z.infer<
  typeof permissionsCategoriesUpdateQuerySchema
>;

export const permissionsCategoriesUpdateResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  value: z.strictObject({
    orgId: z.string(),
    id: z.string(),
    key: z.union([z.string(), z.null()]),
    name: z.string(),
    kind: z.enum(["fixed", "evidence"]),
    confidentialityLevel: z.union([
      z.number().int().min(-9007199254740991).max(9007199254740991),
      z.null(),
    ]),
    allowGroup: z.boolean(),
    allowStore: z.boolean(),
    retired: z.boolean(),
    dimensions: z.array(
      z.strictObject({
        orgId: z.string(),
        categoryId: z.string(),
        dimensionId: z.string(),
      }),
    ),
  }),
});

export type PermissionsCategoriesUpdateResponse = z.infer<
  typeof permissionsCategoriesUpdateResponseSchema
>;

export const permissionsCutoverSuspendBodySchema = z.strictObject({
  expectedVersion: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
  confirm: z.literal(true),
});

export type PermissionsCutoverSuspendBody = z.infer<
  typeof permissionsCutoverSuspendBodySchema
>;

export const permissionsCutoverSuspendParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type PermissionsCutoverSuspendParams = z.infer<
  typeof permissionsCutoverSuspendParamsSchema
>;

export const permissionsCutoverSuspendQuerySchema = z.strictObject({});

export type PermissionsCutoverSuspendQuery = z.infer<
  typeof permissionsCutoverSuspendQuerySchema
>;

export const permissionsCutoverSuspendResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  value: z.strictObject({
    mode: z.literal("suspended"),
  }),
});

export type PermissionsCutoverSuspendResponse = z.infer<
  typeof permissionsCutoverSuspendResponseSchema
>;

export const permissionsDimensionsCreateBodySchema = z.strictObject({
  expectedVersion: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
  id: z.string().min(1).max(64),
  name: z.string().min(1).max(255),
  retired: z.boolean().optional(),
});

export type PermissionsDimensionsCreateBody = z.infer<
  typeof permissionsDimensionsCreateBodySchema
>;

export const permissionsDimensionsCreateParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type PermissionsDimensionsCreateParams = z.infer<
  typeof permissionsDimensionsCreateParamsSchema
>;

export const permissionsDimensionsCreateQuerySchema = z.strictObject({});

export type PermissionsDimensionsCreateQuery = z.infer<
  typeof permissionsDimensionsCreateQuerySchema
>;

export const permissionsDimensionsCreateResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  value: z.strictObject({
    orgId: z.string(),
    id: z.string(),
    name: z.string(),
    retired: z.boolean(),
  }),
});

export type PermissionsDimensionsCreateResponse = z.infer<
  typeof permissionsDimensionsCreateResponseSchema
>;

export const permissionsDimensionsListBodySchema = z.strictObject({});

export type PermissionsDimensionsListBody = z.infer<
  typeof permissionsDimensionsListBodySchema
>;

export const permissionsDimensionsListParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type PermissionsDimensionsListParams = z.infer<
  typeof permissionsDimensionsListParamsSchema
>;

export const permissionsDimensionsListQuerySchema = z.strictObject({});

export type PermissionsDimensionsListQuery = z.infer<
  typeof permissionsDimensionsListQuerySchema
>;

export const permissionsDimensionsListResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  dimensions: z.array(
    z.strictObject({
      orgId: z.string(),
      id: z.string(),
      name: z.string(),
      retired: z.boolean(),
      values: z.array(
        z.strictObject({
          orgId: z.string(),
          dimensionId: z.string(),
          id: z.string(),
          name: z.string(),
          retired: z.boolean(),
        }),
      ),
    }),
  ),
});

export type PermissionsDimensionsListResponse = z.infer<
  typeof permissionsDimensionsListResponseSchema
>;

export const permissionsDimensionsUpdateBodySchema = z.strictObject({
  expectedVersion: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
  name: z.string().min(1).max(255),
  retired: z.boolean().optional(),
});

export type PermissionsDimensionsUpdateBody = z.infer<
  typeof permissionsDimensionsUpdateBodySchema
>;

export const permissionsDimensionsUpdateParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
  id: z.string().min(1).max(64),
});

export type PermissionsDimensionsUpdateParams = z.infer<
  typeof permissionsDimensionsUpdateParamsSchema
>;

export const permissionsDimensionsUpdateQuerySchema = z.strictObject({});

export type PermissionsDimensionsUpdateQuery = z.infer<
  typeof permissionsDimensionsUpdateQuerySchema
>;

export const permissionsDimensionsUpdateResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  value: z.strictObject({
    orgId: z.string(),
    id: z.string(),
    name: z.string(),
    retired: z.boolean(),
  }),
});

export type PermissionsDimensionsUpdateResponse = z.infer<
  typeof permissionsDimensionsUpdateResponseSchema
>;

export const permissionsDimensionsValueCreateBodySchema = z.strictObject({
  expectedVersion: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
  id: z.string().min(1).max(64),
  name: z.string().min(1).max(255),
  retired: z.boolean().optional(),
});

export type PermissionsDimensionsValueCreateBody = z.infer<
  typeof permissionsDimensionsValueCreateBodySchema
>;

export const permissionsDimensionsValueCreateParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
  dimensionId: z.string().min(1).max(64),
});

export type PermissionsDimensionsValueCreateParams = z.infer<
  typeof permissionsDimensionsValueCreateParamsSchema
>;

export const permissionsDimensionsValueCreateQuerySchema = z.strictObject({});

export type PermissionsDimensionsValueCreateQuery = z.infer<
  typeof permissionsDimensionsValueCreateQuerySchema
>;

export const permissionsDimensionsValueCreateResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  value: z.strictObject({
    orgId: z.string(),
    dimensionId: z.string(),
    id: z.string(),
    name: z.string(),
    retired: z.boolean(),
  }),
});

export type PermissionsDimensionsValueCreateResponse = z.infer<
  typeof permissionsDimensionsValueCreateResponseSchema
>;

export const permissionsDimensionsValueUpdateBodySchema = z.strictObject({
  expectedVersion: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
  name: z.string().min(1).max(255),
  retired: z.boolean().optional(),
});

export type PermissionsDimensionsValueUpdateBody = z.infer<
  typeof permissionsDimensionsValueUpdateBodySchema
>;

export const permissionsDimensionsValueUpdateParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
  dimensionId: z.string().min(1).max(64),
  id: z.string().min(1).max(64),
});

export type PermissionsDimensionsValueUpdateParams = z.infer<
  typeof permissionsDimensionsValueUpdateParamsSchema
>;

export const permissionsDimensionsValueUpdateQuerySchema = z.strictObject({});

export type PermissionsDimensionsValueUpdateQuery = z.infer<
  typeof permissionsDimensionsValueUpdateQuerySchema
>;

export const permissionsDimensionsValueUpdateResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  value: z.strictObject({
    orgId: z.string(),
    dimensionId: z.string(),
    id: z.string(),
    name: z.string(),
    retired: z.boolean(),
  }),
});

export type PermissionsDimensionsValueUpdateResponse = z.infer<
  typeof permissionsDimensionsValueUpdateResponseSchema
>;

export const permissionsDocumentsListBodySchema = z.strictObject({});

export type PermissionsDocumentsListBody = z.infer<
  typeof permissionsDocumentsListBodySchema
>;

export const permissionsDocumentsListParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type PermissionsDocumentsListParams = z.infer<
  typeof permissionsDocumentsListParamsSchema
>;

export const permissionsDocumentsListQuerySchema = z.strictObject({
  search: z.string().max(256).optional(),
  cursor: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,32}$")).optional(),
});

export type PermissionsDocumentsListQuery = z.infer<
  typeof permissionsDocumentsListQuerySchema
>;

export const permissionsDocumentsListResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  documents: z.array(
    z.strictObject({
      id: z.string(),
      title: z.string(),
      status: z.string(),
      categoryId: z.union([z.string(), z.null()]),
      fileConfidentialityLevel: z.union([
        z.number().int().min(-9007199254740991).max(9007199254740991),
        z.null(),
      ]),
      valid: z.boolean(),
      scopes: z.array(
        z.union([
          z.strictObject({
            enterpriseKey: z.string().min(1),
            ownership: z.literal("group"),
            dimensions: z
              .object({})
              .catchall(rPermissionsDocumentsListSchema0Schema),
          }),
          z.strictObject({
            enterpriseKey: z.string().min(1),
            ownership: z.literal("store"),
            storeName: z.string().min(1).max(255),
            dimensions: z
              .object({})
              .catchall(rPermissionsDocumentsListSchema0Schema),
          }),
        ]),
      ),
    }),
  ),
  nextCursor: z.union([z.string(), z.null()]),
});

export type PermissionsDocumentsListResponse = z.infer<
  typeof permissionsDocumentsListResponseSchema
>;

export const permissionsDocumentsUpdateBodySchema = z.strictObject({
  expectedVersion: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
  categoryId: z.string().min(1).max(64),
  fileConfidentialityLevel: z.number().int().min(0).max(3),
  scopes: z.array(bPermissionsDocumentsUpdateSchema0Schema).min(1).max(1000),
  historicalSupplementReason: z.string().min(1).max(2048).optional(),
});

export type PermissionsDocumentsUpdateBody = z.infer<
  typeof permissionsDocumentsUpdateBodySchema
>;

export const permissionsDocumentsUpdateParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
  documentId: z.string().min(1).max(64),
});

export type PermissionsDocumentsUpdateParams = z.infer<
  typeof permissionsDocumentsUpdateParamsSchema
>;

export const permissionsDocumentsUpdateQuerySchema = z.strictObject({});

export type PermissionsDocumentsUpdateQuery = z.infer<
  typeof permissionsDocumentsUpdateQuerySchema
>;

export const permissionsDocumentsUpdateResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  value: z.strictObject({
    orgId: z.string(),
    id: z.string(),
    kind: z.enum([
      "store_review",
      "cost_card",
      "evidence",
      "structured",
      "quarantine_certificate",
      "ledger_pdf",
      "source_fragment",
    ]),
    resourceKey: z.string(),
    categoryId: z.string(),
    valid: z.boolean(),
    fileConfidentialityLevel: z.union([
      z.number().int().min(-9007199254740991).max(9007199254740991),
      z.null(),
    ]),
    contentVersion: z.string(),
    authorizationVersion: z.string(),
    documentId: z.union([z.string(), z.null()]),
    sourceDocumentId: z.union([z.string(), z.null()]),
    scopes: z.array(
      z.strictObject({
        orgId: z.string(),
        resourceId: z.string(),
        id: z.string(),
        enterpriseKey: z.string(),
        ownership: z.enum(["group", "store"]),
        storeName: z.union([z.string(), z.null()]),
        dimensions: z.array(
          z.strictObject({
            orgId: z.string(),
            resourceId: z.string(),
            scopeId: z.string(),
            dimensionId: z.string(),
            valueId: z.string(),
          }),
        ),
      }),
    ),
  }),
});

export type PermissionsDocumentsUpdateResponse = z.infer<
  typeof permissionsDocumentsUpdateResponseSchema
>;

export const permissionsEnterprisesDeclareBodySchema = z.strictObject({
  expectedVersion: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
  name: z.string().min(1).max(255),
});

export type PermissionsEnterprisesDeclareBody = z.infer<
  typeof permissionsEnterprisesDeclareBodySchema
>;

export const permissionsEnterprisesDeclareParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type PermissionsEnterprisesDeclareParams = z.infer<
  typeof permissionsEnterprisesDeclareParamsSchema
>;

export const permissionsEnterprisesDeclareQuerySchema = z.strictObject({});

export type PermissionsEnterprisesDeclareQuery = z.infer<
  typeof permissionsEnterprisesDeclareQuerySchema
>;

export const permissionsEnterprisesDeclareResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  value: z.strictObject({
    orgId: z.string(),
    enterpriseKey: z.string(),
    enterpriseName: z.string(),
  }),
});

export type PermissionsEnterprisesDeclareResponse = z.infer<
  typeof permissionsEnterprisesDeclareResponseSchema
>;

export const permissionsEnterprisesListBodySchema = z.strictObject({});

export type PermissionsEnterprisesListBody = z.infer<
  typeof permissionsEnterprisesListBodySchema
>;

export const permissionsEnterprisesListParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type PermissionsEnterprisesListParams = z.infer<
  typeof permissionsEnterprisesListParamsSchema
>;

export const permissionsEnterprisesListQuerySchema = z.strictObject({});

export type PermissionsEnterprisesListQuery = z.infer<
  typeof permissionsEnterprisesListQuerySchema
>;

export const permissionsEnterprisesListResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  enterprises: z.array(
    z.strictObject({
      enterpriseKey: z.string(),
      enterpriseName: z.string(),
    }),
  ),
});

export type PermissionsEnterprisesListResponse = z.infer<
  typeof permissionsEnterprisesListResponseSchema
>;

export const permissionsEnterprisesPreviewBodySchema = z.strictObject({
  name: z.string().min(1).max(255),
});

export type PermissionsEnterprisesPreviewBody = z.infer<
  typeof permissionsEnterprisesPreviewBodySchema
>;

export const permissionsEnterprisesPreviewParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type PermissionsEnterprisesPreviewParams = z.infer<
  typeof permissionsEnterprisesPreviewParamsSchema
>;

export const permissionsEnterprisesPreviewQuerySchema = z.strictObject({});

export type PermissionsEnterprisesPreviewQuery = z.infer<
  typeof permissionsEnterprisesPreviewQuerySchema
>;

export const permissionsEnterprisesPreviewResponseSchema = z.strictObject({
  enterpriseKey: z.string(),
  enterpriseName: z.string(),
});

export type PermissionsEnterprisesPreviewResponse = z.infer<
  typeof permissionsEnterprisesPreviewResponseSchema
>;

export const permissionsMeReadBodySchema = z.strictObject({});

export type PermissionsMeReadBody = z.infer<typeof permissionsMeReadBodySchema>;

export const permissionsMeReadParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type PermissionsMeReadParams = z.infer<
  typeof permissionsMeReadParamsSchema
>;

export const permissionsMeReadQuerySchema = z.strictObject({
  includeWorkforce: z.enum(["true", "false"]).optional(),
});

export type PermissionsMeReadQuery = z.infer<
  typeof permissionsMeReadQuerySchema
>;

export const permissionsMeReadResponseSchema = z.strictObject({
  orgId: z.string(),
  userAccountId: z.string(),
  role: z.enum(["admin", "employee"]),
  disabled: z.boolean(),
  clearance: z.number().int().min(-9007199254740991).max(9007199254740991),
  mode: z.enum(["enabled", "suspended"]),
  authorizationVersion: z.string(),
  categories: z.array(
    z.strictObject({
      id: z.string(),
      key: z.string().optional(),
      kind: z.enum(["fixed", "evidence"]),
      confidentialityLevel: z.union([
        z.number().int().min(-9007199254740991).max(9007199254740991),
        z.null(),
      ]),
      ownerships: z.array(rPermissionsMeReadSchema0Schema),
      requiredDimensionIds: z.array(z.string()),
    }),
  ),
  grants: z.array(
    z.strictObject({
      id: z.string(),
      orgId: z.string(),
      enterpriseKey: z.string(),
      categoryIds: z.array(z.string()),
      ownership: rPermissionsMeReadSchema0Schema,
      stores: rPermissionsMeReadSchema1Schema.optional(),
      dimensions: z.object({}).catchall(rPermissionsMeReadSchema1Schema),
    }),
  ),
  workforceStores: z
    .array(
      z.strictObject({
        enterpriseKey: z.string(),
        storeId: z
          .string()
          .regex(
            new RegExp(
              "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
            ),
          ),
        name: z.string(),
      }),
    )
    .optional(),
  storeProfileEnterprises: rPermissionsMeReadSchema3Schema.optional(),
  profitStatementEnterprises: rPermissionsMeReadSchema3Schema.optional(),
  storeReviewEnterprises: rPermissionsMeReadSchema3Schema,
});

export type PermissionsMeReadResponse = z.infer<
  typeof permissionsMeReadResponseSchema
>;

export const permissionsStoresListBodySchema = z.strictObject({});

export type PermissionsStoresListBody = z.infer<
  typeof permissionsStoresListBodySchema
>;

export const permissionsStoresListParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type PermissionsStoresListParams = z.infer<
  typeof permissionsStoresListParamsSchema
>;

export const permissionsStoresListQuerySchema = z.strictObject({});

export type PermissionsStoresListQuery = z.infer<
  typeof permissionsStoresListQuerySchema
>;

export const permissionsStoresListResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  stores: z.array(
    z.strictObject({
      orgId: z.string(),
      enterpriseKey: z.string(),
      name: z.string(),
      retired: z.boolean(),
      storeId: z
        .string()
        .regex(
          new RegExp(
            "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
          ),
        )
        .optional(),
      officialName: z.string().optional(),
      confirmation: z.enum(["pending", "confirmed", "historical"]).optional(),
      version: z.string().optional(),
    }),
  ),
});

export type PermissionsStoresListResponse = z.infer<
  typeof permissionsStoresListResponseSchema
>;

export const permissionsStoresUpsertBodySchema = z.strictObject({
  expectedVersion: z.string().regex(new RegExp("^(0|[1-9]\\d*)$")),
  enterpriseKey: z.string().min(1).max(128).optional(),
  enterpriseName: bPermissionsStoresUpsertSchema0Schema.optional(),
  name: bPermissionsStoresUpsertSchema0Schema,
  retired: z.boolean().optional(),
});

export type PermissionsStoresUpsertBody = z.infer<
  typeof permissionsStoresUpsertBodySchema
>;

export const permissionsStoresUpsertParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type PermissionsStoresUpsertParams = z.infer<
  typeof permissionsStoresUpsertParamsSchema
>;

export const permissionsStoresUpsertQuerySchema = z.strictObject({});

export type PermissionsStoresUpsertQuery = z.infer<
  typeof permissionsStoresUpsertQuerySchema
>;

export const permissionsStoresUpsertResponseSchema = z.strictObject({
  authorizationVersion: z.string(),
  value: z.strictObject({
    orgId: z.string(),
    enterpriseKey: z.string(),
    name: z.string(),
    retired: z.boolean(),
    storeId: z
      .string()
      .regex(
        new RegExp(
          "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
        ),
      )
      .optional(),
    officialName: z.string().optional(),
    confirmation: z.enum(["pending", "confirmed", "historical"]).optional(),
    version: z.string().optional(),
    enterpriseName: z.string(),
  }),
});

export type PermissionsStoresUpsertResponse = z.infer<
  typeof permissionsStoresUpsertResponseSchema
>;

export const registrationCompleteBodySchema = z.strictObject({
  organizationName: z.string().min(1).max(191),
  displayName: z.string().min(1).max(191),
  password: z.string().min(1).max(1024),
});

export type RegistrationCompleteBody = z.infer<
  typeof registrationCompleteBodySchema
>;

export const registrationCompleteParamsSchema = z.strictObject({});

export type RegistrationCompleteParams = z.infer<
  typeof registrationCompleteParamsSchema
>;

export const registrationCompleteQuerySchema = z.strictObject({});

export type RegistrationCompleteQuery = z.infer<
  typeof registrationCompleteQuerySchema
>;

export const registrationCompleteResponseSchema = z.union([
  z.strictObject({
    status: z.literal("pending_activation"),
  }),
  z.strictObject({
    identity: z.strictObject({
      userAccountId: z.string().min(1),
      displayName: z.string().min(1),
      email: z.string().min(1),
      orgId: z.string().min(1),
      organizationName: z.string().min(1),
      role: z.enum(["admin", "employee"]),
      clearance: z.number().int().min(0).max(3),
    }),
    csrfToken: z.string().min(1),
    canUseOrgSkills: z.boolean().optional(),
    canManageSettings: z.boolean(),
    canReadInspections: z.boolean().optional(),
    canFillInspections: z.boolean().optional(),
    canManageInspectionTemplates: z.boolean().optional(),
    canReadStoreProfiles: z.boolean().optional(),
    canWriteStoreProfiles: z.boolean().optional(),
  }),
]);

export type RegistrationCompleteResponse = z.infer<
  typeof registrationCompleteResponseSchema
>;

export const registrationSendCodeBodySchema = z.strictObject({
  email: z.string().min(1).max(320),
  humanChallengeToken: z.string().min(1).max(4096).optional(),
});

export type RegistrationSendCodeBody = z.infer<
  typeof registrationSendCodeBodySchema
>;

export const registrationSendCodeParamsSchema = z.strictObject({});

export type RegistrationSendCodeParams = z.infer<
  typeof registrationSendCodeParamsSchema
>;

export const registrationSendCodeQuerySchema = z.strictObject({});

export type RegistrationSendCodeQuery = z.infer<
  typeof registrationSendCodeQuerySchema
>;

export const registrationSendCodeResponseSchema = z.strictObject({
  csrfToken: z.string().min(1),
  expiresAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
      ),
    ),
  resendAvailableAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
      ),
    ),
});

export type RegistrationSendCodeResponse = z.infer<
  typeof registrationSendCodeResponseSchema
>;

export const registrationSessionBodySchema = z.strictObject({});

export type RegistrationSessionBody = z.infer<
  typeof registrationSessionBodySchema
>;

export const registrationSessionParamsSchema = z.strictObject({});

export type RegistrationSessionParams = z.infer<
  typeof registrationSessionParamsSchema
>;

export const registrationSessionQuerySchema = z.strictObject({});

export type RegistrationSessionQuery = z.infer<
  typeof registrationSessionQuerySchema
>;

export const registrationSessionResponseSchema = z.union([
  z.strictObject({
    status: z.literal("start"),
    captcha: rRegistrationSessionSchema0Schema,
  }),
  z.strictObject({
    status: z.literal("sent"),
    captcha: rRegistrationSessionSchema0Schema,
    email: rRegistrationSessionSchema1Schema,
    csrfToken: rRegistrationSessionSchema2Schema,
    expiresAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
    resendAvailableAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
  }),
  z.strictObject({
    status: z.literal("verified"),
    captcha: rRegistrationSessionSchema0Schema,
    email: rRegistrationSessionSchema1Schema,
    csrfToken: rRegistrationSessionSchema2Schema,
  }),
  z.strictObject({
    status: z.literal("email_in_use"),
    captcha: rRegistrationSessionSchema0Schema,
    email: rRegistrationSessionSchema1Schema,
    csrfToken: rRegistrationSessionSchema2Schema,
  }),
]);

export type RegistrationSessionResponse = z.infer<
  typeof registrationSessionResponseSchema
>;

export const registrationVerifyCodeBodySchema = z.strictObject({
  code: z.string().regex(new RegExp("^[0-9]{6}$")),
});

export type RegistrationVerifyCodeBody = z.infer<
  typeof registrationVerifyCodeBodySchema
>;

export const registrationVerifyCodeParamsSchema = z.strictObject({});

export type RegistrationVerifyCodeParams = z.infer<
  typeof registrationVerifyCodeParamsSchema
>;

export const registrationVerifyCodeQuerySchema = z.strictObject({});

export type RegistrationVerifyCodeQuery = z.infer<
  typeof registrationVerifyCodeQuerySchema
>;

export const registrationVerifyCodeResponseSchema = z.strictObject({
  status: z.enum(["verified", "email_in_use"]),
});

export type RegistrationVerifyCodeResponse = z.infer<
  typeof registrationVerifyCodeResponseSchema
>;

export const salesAttributionsConfirmBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  storeIds: z
    .array(bSalesAttributionsConfirmSchema0Schema)
    .min(1)
    .max(31)
    .optional(),
  from: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    )
    .optional(),
  to: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    )
    .optional(),
  changes: z.array(bSalesAttributionsConfirmSchema1Schema).min(1).max(100),
  previewRef: z.string().min(1).max(128),
  expectedVersions: z
    .array(bSalesAttributionsConfirmSchema20Schema)
    .min(1)
    .max(100),
  requestId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
});

export type SalesAttributionsConfirmBody = z.infer<
  typeof salesAttributionsConfirmBodySchema
>;

export const salesAttributionsConfirmParamsSchema = z.strictObject({});

export type SalesAttributionsConfirmParams = z.infer<
  typeof salesAttributionsConfirmParamsSchema
>;

export const salesAttributionsConfirmQuerySchema = z.strictObject({});

export type SalesAttributionsConfirmQuery = z.infer<
  typeof salesAttributionsConfirmQuerySchema
>;

export const salesAttributionsConfirmResponseSchema = z.strictObject({
  receiptId: z.string(),
  requestId: z.string(),
  applied: rSalesAttributionsConfirmSchema0Schema,
  skipped: rSalesAttributionsConfirmSchema0Schema,
  confirmedAt: z.string(),
});

export type SalesAttributionsConfirmResponse = z.infer<
  typeof salesAttributionsConfirmResponseSchema
>;

export const salesAttributionsPreviewBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  storeIds: z
    .array(bSalesAttributionsPreviewSchema0Schema)
    .min(1)
    .max(31)
    .optional(),
  from: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    )
    .optional(),
  to: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    )
    .optional(),
  changes: z.array(bSalesAttributionsPreviewSchema1Schema).min(1).max(100),
});

export type SalesAttributionsPreviewBody = z.infer<
  typeof salesAttributionsPreviewBodySchema
>;

export const salesAttributionsPreviewParamsSchema = z.strictObject({});

export type SalesAttributionsPreviewParams = z.infer<
  typeof salesAttributionsPreviewParamsSchema
>;

export const salesAttributionsPreviewQuerySchema = z.strictObject({});

export type SalesAttributionsPreviewQuery = z.infer<
  typeof salesAttributionsPreviewQuerySchema
>;

export const salesAttributionsPreviewResponseSchema = z.strictObject({
  previewRef: z.string(),
  expectedVersions: z.array(rSalesAttributionsPreviewSchema0Schema),
  expiresAt: z.string(),
  added: rSalesAttributionsPreviewSchema0Schema,
  replaced: rSalesAttributionsPreviewSchema0Schema,
  skipped: rSalesAttributionsPreviewSchema0Schema,
  conflicts: rSalesAttributionsPreviewSchema0Schema,
  rows: z.array(
    z.strictObject({
      sourceVersion: z.string().optional(),
      unit: rSalesAttributionsPreviewSchema1Schema.optional(),
      spec: rSalesAttributionsPreviewSchema1Schema.optional(),
      name: z.string().optional(),
      currentTarget: z
        .union([
          z.strictObject({
            target: rSalesAttributionsPreviewSchema2Schema,
            targetVersion: z.string().regex(new RegExp("^[a-f0-9]{64}$")),
            name: z.string(),
            unit: rSalesAttributionsPreviewSchema1Schema,
            spec: rSalesAttributionsPreviewSchema1Schema,
          }),
          z.null(),
        ])
        .optional(),
      segments: z
        .array(
          z.strictObject({
            effectiveFrom: rSalesAttributionsPreviewSchema1Schema,
            effectiveTo: rSalesAttributionsPreviewSchema1Schema,
            before: z.union([rSalesAttributionsPreviewSchema2Schema, z.null()]),
            after: z.union([rSalesAttributionsPreviewSchema2Schema, z.null()]),
          }),
        )
        .optional(),
      directAmount: rSalesAttributionsPreviewSchema1Schema.optional(),
      inheritedAmount: rSalesAttributionsPreviewSchema1Schema.optional(),
      subject: z.union([
        z.strictObject({
          source: rSalesAttributionsPreviewSchema6Schema,
          code: rSalesAttributionsPreviewSchema4Schema,
          kind: z.literal("standard"),
          sku: rSalesAttributionsPreviewSchema4Schema,
          entryId: z.string().min(1).max(32),
        }),
        z.strictObject({
          source: rSalesAttributionsPreviewSchema6Schema,
          code: rSalesAttributionsPreviewSchema4Schema,
          storeId: rSalesAttributionsPreviewSchema3Schema,
          spec: rSalesAttributionsPreviewSchema7Schema.optional(),
          kind: z.literal("store"),
          channel: z.literal("店内销售"),
        }),
        z.strictObject({
          source: rSalesAttributionsPreviewSchema6Schema,
          code: rSalesAttributionsPreviewSchema4Schema,
          storeId: rSalesAttributionsPreviewSchema3Schema,
          spec: rSalesAttributionsPreviewSchema7Schema.optional(),
          kind: z.literal("takeaway"),
          channel: rSalesAttributionsPreviewSchema8Schema,
          shopId: rSalesAttributionsPreviewSchema4Schema.optional(),
          variantId: rSalesAttributionsPreviewSchema4Schema.optional(),
        }),
        z.strictObject({
          source: rSalesAttributionsPreviewSchema6Schema,
          code: rSalesAttributionsPreviewSchema4Schema,
          kind: z.literal("kitchen"),
          storeId: rSalesAttributionsPreviewSchema3Schema,
          channel: z.union([
            z.literal("店内销售"),
            rSalesAttributionsPreviewSchema8Schema,
          ]),
        }),
      ]),
      slot: z.enum(["department", "sku"]),
      status: z.enum(["added", "replaced", "skipped", "conflict"]),
      before: z.union([rSalesAttributionsPreviewSchema2Schema, z.null()]),
      after: z.union([rSalesAttributionsPreviewSchema2Schema, z.null()]),
      amount: rSalesAttributionsPreviewSchema1Schema,
    }),
  ),
});

export type SalesAttributionsPreviewResponse = z.infer<
  typeof salesAttributionsPreviewResponseSchema
>;

export const salesAttributionsQueryBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  storeIds: z
    .array(bSalesAttributionsQuerySchema0Schema)
    .min(1)
    .max(31)
    .optional(),
  from: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    )
    .optional(),
  to: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    )
    .optional(),
  includeDetails: z.boolean().optional(),
  view: z.enum([
    "pending",
    "products",
    "kitchens",
    "takeaway",
    "history",
    "receipt",
    "skus",
  ]),
  search: z.string().max(255).optional(),
  minAbsAmount: z
    .string()
    .regex(new RegExp("^\\d{1,18}(?:\\.\\d{1,2})?$"))
    .optional(),
  subjects: z
    .array(bSalesAttributionsQuerySchema1Schema)
    .min(1)
    .max(100)
    .optional(),
  limit: z.number().int().min(1).max(100).optional(),
  cursor: z.string().min(1).max(256).optional(),
  requestId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    )
    .optional(),
});

export type SalesAttributionsQueryBody = z.infer<
  typeof salesAttributionsQueryBodySchema
>;

export const salesAttributionsQueryParamsSchema = z.strictObject({});

export type SalesAttributionsQueryParams = z.infer<
  typeof salesAttributionsQueryParamsSchema
>;

export const salesAttributionsQueryQuerySchema = z.strictObject({});

export type SalesAttributionsQueryQuery = z.infer<
  typeof salesAttributionsQueryQuerySchema
>;

export const salesAttributionsQueryResponseSchema = z.strictObject({
  rows: z.array(
    z.strictObject({
      targetVersion: z.string().regex(new RegExp("^[a-f0-9]{64}$")).optional(),
      departmentPeriods: z
        .array(rSalesAttributionsQuerySchema0Schema)
        .optional(),
      skuPeriods: z.array(rSalesAttributionsQuerySchema0Schema).optional(),
      sourceVersion: z.string().optional(),
      unit: rSalesAttributionsQuerySchema2Schema.optional(),
      spec: rSalesAttributionsQuerySchema2Schema.optional(),
      assignedAmount: rSalesAttributionsQuerySchema2Schema.optional(),
      pendingPeriods: z
        .array(
          z.strictObject({
            day: z.string(),
            basis: z.string(),
            amount: z.string(),
          }),
        )
        .optional(),
      supersedesVersion: rSalesAttributionsQuerySchema1Schema.optional(),
      departmentPeriod: rSalesAttributionsQuerySchema8Schema.optional(),
      skuPeriod: rSalesAttributionsQuerySchema8Schema.optional(),
      subject: z.union([
        z.union([
          z.strictObject({
            source: rSalesAttributionsQuerySchema9Schema,
            code: rSalesAttributionsQuerySchema6Schema,
            kind: z.literal("standard"),
            sku: rSalesAttributionsQuerySchema6Schema,
            entryId: z.string().min(1).max(32),
          }),
          z.strictObject({
            source: rSalesAttributionsQuerySchema9Schema,
            code: rSalesAttributionsQuerySchema6Schema,
            storeId: rSalesAttributionsQuerySchema5Schema,
            spec: rSalesAttributionsQuerySchema10Schema.optional(),
            kind: z.literal("store"),
            channel: z.literal("店内销售"),
          }),
          z.strictObject({
            source: rSalesAttributionsQuerySchema9Schema,
            code: rSalesAttributionsQuerySchema6Schema,
            storeId: rSalesAttributionsQuerySchema5Schema,
            spec: rSalesAttributionsQuerySchema10Schema.optional(),
            kind: z.literal("takeaway"),
            channel: rSalesAttributionsQuerySchema11Schema,
            shopId: rSalesAttributionsQuerySchema6Schema.optional(),
            variantId: rSalesAttributionsQuerySchema6Schema.optional(),
          }),
          z.strictObject({
            source: rSalesAttributionsQuerySchema9Schema,
            code: rSalesAttributionsQuerySchema6Schema,
            kind: z.literal("kitchen"),
            storeId: rSalesAttributionsQuerySchema5Schema,
            channel: z.union([
              z.literal("店内销售"),
              rSalesAttributionsQuerySchema11Schema,
            ]),
          }),
        ]),
        z.null(),
      ]),
      name: z.string(),
      storeName: rSalesAttributionsQuerySchema2Schema,
      target: z.union([rSalesAttributionsQuerySchema4Schema, z.null()]),
      version: rSalesAttributionsQuerySchema1Schema,
      skuTarget: z.union([rSalesAttributionsQuerySchema4Schema, z.null()]),
      skuVersion: rSalesAttributionsQuerySchema1Schema,
      departmentId: rSalesAttributionsQuerySchema2Schema,
      basis: z.string(),
      amount: rSalesAttributionsQuerySchema2Schema,
      effectiveFrom: rSalesAttributionsQuerySchema2Schema,
      effectiveTo: rSalesAttributionsQuerySchema2Schema,
      source: rSalesAttributionsQuerySchema2Schema,
      kitchen: rSalesAttributionsQuerySchema2Schema,
      reason: rSalesAttributionsQuerySchema2Schema,
      confirmedAt: rSalesAttributionsQuerySchema2Schema,
      actorId: rSalesAttributionsQuerySchema2Schema,
      previousTarget: z
        .union([rSalesAttributionsQuerySchema4Schema, z.null()])
        .optional(),
      slot: z.enum(["department", "sku"]).optional(),
      operation: z.enum(["set", "end", "revoke"]).optional(),
      departments: z
        .array(
          z.strictObject({
            departmentId: rSalesAttributionsQuerySchema2Schema,
            products: rSalesAttributionsQuerySchema1Schema,
            amount: z.string(),
          }),
        )
        .optional(),
    }),
  ),
  canManage: z.boolean(),
  nextCursor: rSalesAttributionsQuerySchema2Schema,
  receipt: z
    .union([
      z.strictObject({
        receiptId: z.string(),
        requestId: z.string(),
        applied: rSalesAttributionsQuerySchema1Schema,
        skipped: rSalesAttributionsQuerySchema1Schema,
        confirmedAt: z.string(),
      }),
      z.null(),
    ])
    .optional(),
});

export type SalesAttributionsQueryResponse = z.infer<
  typeof salesAttributionsQueryResponseSchema
>;

export const sessionLoginBodySchema = z.strictObject({
  email: z.string().min(1).max(320),
  password: z.string().min(1),
});

export type SessionLoginBody = z.infer<typeof sessionLoginBodySchema>;

export const sessionLoginParamsSchema = z.strictObject({});

export type SessionLoginParams = z.infer<typeof sessionLoginParamsSchema>;

export const sessionLoginQuerySchema = z.strictObject({
  includeOrgSkills: z.enum(["true", "false"]).optional(),
  includeInspection: z.enum(["true", "false"]).optional(),
  includeStoreProfiles: z.enum(["true", "false"]).optional(),
});

export type SessionLoginQuery = z.infer<typeof sessionLoginQuerySchema>;

export const sessionLoginResponseSchema = z.strictObject({
  identity: z.strictObject({
    userAccountId: z.string().min(1),
    displayName: z.string().min(1),
    email: z.string().min(1),
    orgId: z.string().min(1),
    organizationName: z.string().min(1),
    role: z.enum(["admin", "employee"]),
    clearance: z.number().int().min(0).max(3),
  }),
  csrfToken: z.string().min(1),
  canUseOrgSkills: z.boolean().optional(),
  canManageSettings: z.boolean(),
  canReadInspections: z.boolean().optional(),
  canFillInspections: z.boolean().optional(),
  canManageInspectionTemplates: z.boolean().optional(),
  canReadStoreProfiles: z.boolean().optional(),
  canWriteStoreProfiles: z.boolean().optional(),
});

export type SessionLoginResponse = z.infer<typeof sessionLoginResponseSchema>;

export const sessionLogoutBodySchema = z.strictObject({});

export type SessionLogoutBody = z.infer<typeof sessionLogoutBodySchema>;

export const sessionLogoutParamsSchema = z.strictObject({});

export type SessionLogoutParams = z.infer<typeof sessionLogoutParamsSchema>;

export const sessionLogoutQuerySchema = z.strictObject({});

export type SessionLogoutQuery = z.infer<typeof sessionLogoutQuerySchema>;

export const sessionLogoutResponseSchema = z.strictObject({
  signedOut: z.literal(true),
});

export type SessionLogoutResponse = z.infer<typeof sessionLogoutResponseSchema>;

export const sessionReadBodySchema = z.strictObject({});

export type SessionReadBody = z.infer<typeof sessionReadBodySchema>;

export const sessionReadParamsSchema = z.strictObject({});

export type SessionReadParams = z.infer<typeof sessionReadParamsSchema>;

export const sessionReadQuerySchema = z.strictObject({
  includeOrgSkills: z.enum(["true", "false"]).optional(),
  includeInspection: z.enum(["true", "false"]).optional(),
  includeStoreProfiles: z.enum(["true", "false"]).optional(),
});

export type SessionReadQuery = z.infer<typeof sessionReadQuerySchema>;

export const sessionReadResponseSchema = z.strictObject({
  identity: z.strictObject({
    userAccountId: z.string().min(1),
    displayName: z.string().min(1),
    email: z.string().min(1),
    orgId: z.string().min(1),
    organizationName: z.string().min(1),
    role: z.enum(["admin", "employee"]),
    clearance: z.number().int().min(0).max(3),
  }),
  csrfToken: z.string().min(1),
  canUseOrgSkills: z.boolean().optional(),
  canManageSettings: z.boolean(),
  canReadInspections: z.boolean().optional(),
  canFillInspections: z.boolean().optional(),
  canManageInspectionTemplates: z.boolean().optional(),
  canReadStoreProfiles: z.boolean().optional(),
  canWriteStoreProfiles: z.boolean().optional(),
});

export type SessionReadResponse = z.infer<typeof sessionReadResponseSchema>;

export const shelfLifeListBodySchema = z.strictObject({});

export type ShelfLifeListBody = z.infer<typeof shelfLifeListBodySchema>;

export const shelfLifeListParamsSchema = z.strictObject({});

export type ShelfLifeListParams = z.infer<typeof shelfLifeListParamsSchema>;

export const shelfLifeListQuerySchema = z.strictObject({
  q: z.string().max(512).optional(),
  cursor: z.string().min(1).max(4096).optional(),
});

export type ShelfLifeListQuery = z.infer<typeof shelfLifeListQuerySchema>;

export const shelfLifeListResponseSchema = z.strictObject({
  items: z.array(
    z.strictObject({
      itemName: z.string().min(1).max(512),
      shelfLife: z.string().min(1).max(255),
    }),
  ),
  nextCursor: z.union([z.string(), z.null()]),
  canManage: z.boolean(),
});

export type ShelfLifeListResponse = z.infer<typeof shelfLifeListResponseSchema>;

export const shelfLifeSaveBodySchema = z.strictObject({
  changes: z.array(bShelfLifeSaveSchema0Schema).min(1).max(500),
});

export type ShelfLifeSaveBody = z.infer<typeof shelfLifeSaveBodySchema>;

export const shelfLifeSaveParamsSchema = z.strictObject({});

export type ShelfLifeSaveParams = z.infer<typeof shelfLifeSaveParamsSchema>;

export const shelfLifeSaveQuerySchema = z.strictObject({});

export type ShelfLifeSaveQuery = z.infer<typeof shelfLifeSaveQuerySchema>;

export const shelfLifeSaveResponseSchema = z.strictObject({
  inserted: rShelfLifeSaveSchema0Schema,
  updated: rShelfLifeSaveSchema0Schema,
  deleted: rShelfLifeSaveSchema0Schema,
  unchanged: rShelfLifeSaveSchema0Schema,
  updatedRows: rShelfLifeSaveSchema0Schema,
  affectedPartitions: rShelfLifeSaveSchema0Schema,
});

export type ShelfLifeSaveResponse = z.infer<typeof shelfLifeSaveResponseSchema>;

export const storeProfilesAreaSaveBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  expectedVersion: z.union([
    z.string().max(20).regex(new RegExp("^(0|[1-9]\\d*)$")),
    z.null(),
  ]),
  records: z.array(bStoreProfilesAreaSaveSchema0Schema).min(1).max(2),
});

export type StoreProfilesAreaSaveBody = z.infer<
  typeof storeProfilesAreaSaveBodySchema
>;

export const storeProfilesAreaSaveParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type StoreProfilesAreaSaveParams = z.infer<
  typeof storeProfilesAreaSaveParamsSchema
>;

export const storeProfilesAreaSaveQuerySchema = z.strictObject({});

export type StoreProfilesAreaSaveQuery = z.infer<
  typeof storeProfilesAreaSaveQuerySchema
>;

export const storeProfilesAreaSaveResponseSchema = z.strictObject({
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  version: z.string().max(20).regex(new RegExp("^(0|[1-9]\\d*)$")),
  records: z.array(rStoreProfilesAreaSaveSchema0Schema).min(1).max(2),
});

export type StoreProfilesAreaSaveResponse = z.infer<
  typeof storeProfilesAreaSaveResponseSchema
>;

export const storeProfilesAttachmentsArchiveBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  attachmentId: z.string().min(1).max(32),
  expectedVersion: z.union([
    z.string().max(20).regex(new RegExp("^(0|[1-9]\\d*)$")),
    z.null(),
  ]),
  confirm: z.literal(true),
});

export type StoreProfilesAttachmentsArchiveBody = z.infer<
  typeof storeProfilesAttachmentsArchiveBodySchema
>;

export const storeProfilesAttachmentsArchiveParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type StoreProfilesAttachmentsArchiveParams = z.infer<
  typeof storeProfilesAttachmentsArchiveParamsSchema
>;

export const storeProfilesAttachmentsArchiveQuerySchema = z.strictObject({});

export type StoreProfilesAttachmentsArchiveQuery = z.infer<
  typeof storeProfilesAttachmentsArchiveQuerySchema
>;

export const storeProfilesAttachmentsArchiveResponseSchema = z.strictObject({
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  version: z.string().max(20).regex(new RegExp("^(0|[1-9]\\d*)$")),
  attachmentId: z.string().min(1).max(32),
  archivedAt: z
    .string()
    .regex(
      new RegExp(
        "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
      ),
    ),
});

export type StoreProfilesAttachmentsArchiveResponse = z.infer<
  typeof storeProfilesAttachmentsArchiveResponseSchema
>;

export const storeProfilesAttachmentsContentBodySchema = z.strictObject({});

export type StoreProfilesAttachmentsContentBody = z.infer<
  typeof storeProfilesAttachmentsContentBodySchema
>;

export const storeProfilesAttachmentsContentParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type StoreProfilesAttachmentsContentParams = z.infer<
  typeof storeProfilesAttachmentsContentParamsSchema
>;

export const storeProfilesAttachmentsContentQuerySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  attachmentId: z.string().min(1).max(32),
  disposition: z.enum(["inline", "attachment"]),
});

export type StoreProfilesAttachmentsContentQuery = z.infer<
  typeof storeProfilesAttachmentsContentQuerySchema
>;

export const storeProfilesAttachmentsContentResponseSchema = z.unknown();

export type StoreProfilesAttachmentsContentResponse = z.infer<
  typeof storeProfilesAttachmentsContentResponseSchema
>;

export const storeProfilesAttachmentsDownloadUrlBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  attachmentId: z.string().min(1).max(32),
});

export type StoreProfilesAttachmentsDownloadUrlBody = z.infer<
  typeof storeProfilesAttachmentsDownloadUrlBodySchema
>;

export const storeProfilesAttachmentsDownloadUrlParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type StoreProfilesAttachmentsDownloadUrlParams = z.infer<
  typeof storeProfilesAttachmentsDownloadUrlParamsSchema
>;

export const storeProfilesAttachmentsDownloadUrlQuerySchema = z.strictObject(
  {},
);

export type StoreProfilesAttachmentsDownloadUrlQuery = z.infer<
  typeof storeProfilesAttachmentsDownloadUrlQuerySchema
>;

export const storeProfilesAttachmentsDownloadUrlResponseSchema = z.strictObject(
  {
    attachmentId: z.string().min(1).max(32),
    downloadUrl: z.string(),
    expiresAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
  },
);

export type StoreProfilesAttachmentsDownloadUrlResponse = z.infer<
  typeof storeProfilesAttachmentsDownloadUrlResponseSchema
>;

export const storeProfilesAttachmentsUploadBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  expectedVersion: z
    .string()
    .max(20)
    .regex(new RegExp("^(0|[1-9]\\d*)$"))
    .optional(),
  kind: z.enum(["floor_plan"]),
  title: z.string().min(1).max(255).optional(),
});

export type StoreProfilesAttachmentsUploadBody = z.infer<
  typeof storeProfilesAttachmentsUploadBodySchema
>;

export const storeProfilesAttachmentsUploadParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type StoreProfilesAttachmentsUploadParams = z.infer<
  typeof storeProfilesAttachmentsUploadParamsSchema
>;

export const storeProfilesAttachmentsUploadQuerySchema = z.strictObject({});

export type StoreProfilesAttachmentsUploadQuery = z.infer<
  typeof storeProfilesAttachmentsUploadQuerySchema
>;

export const storeProfilesAttachmentsUploadResponseSchema = z.strictObject({
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  version: z.string().max(20).regex(new RegExp("^(0|[1-9]\\d*)$")),
  attachment: z.strictObject({
    id: z.string().min(1).max(32),
    kind: z.enum(["floor_plan"]),
    title: z.union([z.string().min(1).max(255), z.null()]),
    originalFileName: z.string().min(1).max(512),
    contentType: z.enum([
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ]),
    byteSize: z.number().int().min(1).max(52428800),
    checksumSha256: z.string().regex(new RegExp("^[a-f0-9]{64}$")),
    createdAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
  }),
});

export type StoreProfilesAttachmentsUploadResponse = z.infer<
  typeof storeProfilesAttachmentsUploadResponseSchema
>;

export const storeProfilesBusinessDayPreviewBodySchema = z.strictObject({
  enterpriseKey: bStoreProfilesBusinessDayPreviewSchema0Schema,
  storeId: bStoreProfilesBusinessDayPreviewSchema1Schema,
  expectedVersion: bStoreProfilesBusinessDayPreviewSchema2Schema,
  effectiveFrom: bStoreProfilesBusinessDayPreviewSchema3Schema,
  startTime: bStoreProfilesBusinessDayPreviewSchema4Schema,
  endTime: bStoreProfilesBusinessDayPreviewSchema4Schema,
  endDay: bStoreProfilesBusinessDayPreviewSchema5Schema,
});

export type StoreProfilesBusinessDayPreviewBody = z.infer<
  typeof storeProfilesBusinessDayPreviewBodySchema
>;

export const storeProfilesBusinessDayPreviewParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type StoreProfilesBusinessDayPreviewParams = z.infer<
  typeof storeProfilesBusinessDayPreviewParamsSchema
>;

export const storeProfilesBusinessDayPreviewQuerySchema = z.strictObject({});

export type StoreProfilesBusinessDayPreviewQuery = z.infer<
  typeof storeProfilesBusinessDayPreviewQuerySchema
>;

export const storeProfilesBusinessDayPreviewResponseSchema = z.strictObject({
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  version: z.union([
    z.string().max(20).regex(new RegExp("^(0|[1-9]\\d*)$")),
    z.null(),
  ]),
  window: z.strictObject({
    businessDate: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
        ),
      ),
    startsAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
    endsAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
    rule: z.strictObject({
      startTime: rStoreProfilesBusinessDayPreviewSchema0Schema,
      endTime: rStoreProfilesBusinessDayPreviewSchema0Schema,
      endDay: z.enum(["same_day", "next_day"]),
      effectiveFrom: z.union([
        z
          .string()
          .regex(
            new RegExp(
              "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
            ),
          ),
        z.null(),
      ]),
      version: z.union([
        z.string().max(20).regex(new RegExp("^(0|[1-9]\\d*)$")),
        z.null(),
      ]),
    }),
  }),
  affectedPublishedDates: z.array(
    z
      .string()
      .regex(
        new RegExp(
          "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
        ),
      ),
  ),
});

export type StoreProfilesBusinessDayPreviewResponse = z.infer<
  typeof storeProfilesBusinessDayPreviewResponseSchema
>;

export const storeProfilesBusinessDaySaveBodySchema = z.strictObject({
  enterpriseKey: bStoreProfilesBusinessDaySaveSchema0Schema,
  storeId: bStoreProfilesBusinessDaySaveSchema1Schema,
  expectedVersion: bStoreProfilesBusinessDaySaveSchema2Schema,
  effectiveFrom: bStoreProfilesBusinessDaySaveSchema3Schema,
  startTime: bStoreProfilesBusinessDaySaveSchema4Schema,
  endTime: bStoreProfilesBusinessDaySaveSchema4Schema,
  endDay: bStoreProfilesBusinessDaySaveSchema5Schema,
});

export type StoreProfilesBusinessDaySaveBody = z.infer<
  typeof storeProfilesBusinessDaySaveBodySchema
>;

export const storeProfilesBusinessDaySaveParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type StoreProfilesBusinessDaySaveParams = z.infer<
  typeof storeProfilesBusinessDaySaveParamsSchema
>;

export const storeProfilesBusinessDaySaveQuerySchema = z.strictObject({});

export type StoreProfilesBusinessDaySaveQuery = z.infer<
  typeof storeProfilesBusinessDaySaveQuerySchema
>;

export const storeProfilesBusinessDaySaveResponseSchema = z.strictObject({
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  version: z.string().max(20).regex(new RegExp("^(0|[1-9]\\d*)$")),
  rule: z.strictObject({
    startTime: rStoreProfilesBusinessDaySaveSchema0Schema,
    endTime: rStoreProfilesBusinessDaySaveSchema0Schema,
    endDay: z.enum(["same_day", "next_day"]),
    effectiveFrom: z.union([
      z
        .string()
        .regex(
          new RegExp(
            "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
          ),
        ),
      z.null(),
    ]),
    version: z.union([
      z.string().max(20).regex(new RegExp("^(0|[1-9]\\d*)$")),
      z.null(),
    ]),
  }),
  affectedPublishedDates: z.array(
    z
      .string()
      .regex(
        new RegExp(
          "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
        ),
      ),
  ),
});

export type StoreProfilesBusinessDaySaveResponse = z.infer<
  typeof storeProfilesBusinessDaySaveResponseSchema
>;

export const storeProfilesContextBodySchema = z.strictObject({});

export type StoreProfilesContextBody = z.infer<
  typeof storeProfilesContextBodySchema
>;

export const storeProfilesContextParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type StoreProfilesContextParams = z.infer<
  typeof storeProfilesContextParamsSchema
>;

export const storeProfilesContextQuerySchema = z.strictObject({});

export type StoreProfilesContextQuery = z.infer<
  typeof storeProfilesContextQuerySchema
>;

export const storeProfilesContextResponseSchema = z.strictObject({
  enterprises: z.array(
    z.strictObject({
      enterpriseKey: z.string().min(1).max(128),
      enterpriseName: z.string().min(1).max(255),
    }),
  ),
  businessDate: z
    .string()
    .regex(
      new RegExp(
        "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    ),
});

export type StoreProfilesContextResponse = z.infer<
  typeof storeProfilesContextResponseSchema
>;

export const storeProfilesQueryBodySchema = z.strictObject({
  view: bStoreProfilesQuerySchema0Schema.optional(),
  asOf: bStoreProfilesQuerySchema1Schema.optional(),
  includeBusinessDay: bStoreProfilesQuerySchema2Schema.optional(),
  status: bStoreProfilesQuerySchema4Schema.optional(),
  search: bStoreProfilesQuerySchema5Schema.optional(),
  enterpriseKey: bStoreProfilesQuerySchema6Schema,
  storeIds: bStoreProfilesQuerySchema7Schema.optional(),
  cursor: bStoreProfilesQuerySchema9Schema.optional(),
  limit: bStoreProfilesQuerySchema10Schema.optional(),
});

export type StoreProfilesQueryBody = z.infer<
  typeof storeProfilesQueryBodySchema
>;

export const storeProfilesQueryParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type StoreProfilesQueryParams = z.infer<
  typeof storeProfilesQueryParamsSchema
>;

export const storeProfilesQueryQuerySchema = z.strictObject({});

export type StoreProfilesQueryQuery = z.infer<
  typeof storeProfilesQueryQuerySchema
>;

export const storeProfilesQueryResponseSchema = z.strictObject({
  view: rStoreProfilesQuerySchema0Schema,
  asOf: rStoreProfilesQuerySchema1Schema,
  businessDate: rStoreProfilesQuerySchema1Schema,
  readableCount: rStoreProfilesQuerySchema2Schema,
  writableCount: rStoreProfilesQuerySchema3Schema,
  matchedCount: rStoreProfilesQuerySchema4Schema,
  items: rStoreProfilesQuerySchema5Schema,
  nextCursor: rStoreProfilesQuerySchema28Schema,
});

export type StoreProfilesQueryResponse = z.infer<
  typeof storeProfilesQueryResponseSchema
>;

export const storeProfilesRentSaveBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  expectedVersion: z.union([bStoreProfilesRentSaveSchema0Schema, z.null()]),
  id: bStoreProfilesRentSaveSchema1Schema.optional(),
  rentPerSqmDay: z
    .string()
    .regex(new RegExp("^(?:0|[1-9]\\d{0,7})(?:\\.\\d{1,4})?$")),
  effectiveFrom: z
    .string()
    .regex(
      new RegExp(
        "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
      ),
    ),
  note: z.union([z.string().min(1).max(1000), z.null()]),
});

export type StoreProfilesRentSaveBody = z.infer<
  typeof storeProfilesRentSaveBodySchema
>;

export const storeProfilesRentSaveParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type StoreProfilesRentSaveParams = z.infer<
  typeof storeProfilesRentSaveParamsSchema
>;

export const storeProfilesRentSaveQuerySchema = z.strictObject({});

export type StoreProfilesRentSaveQuery = z.infer<
  typeof storeProfilesRentSaveQuerySchema
>;

export const storeProfilesRentSaveResponseSchema = z.strictObject({
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  version: z.string().max(20).regex(new RegExp("^(0|[1-9]\\d*)$")),
  record: z.strictObject({
    id: z.string().min(1).max(32),
    voidedAt: z.union([
      z
        .string()
        .regex(
          new RegExp(
            "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
          ),
        ),
      z.null(),
    ]),
    rentPerSqmDay: z
      .string()
      .regex(new RegExp("^(?:0|[1-9]\\d{0,7})(?:\\.\\d{1,4})?$")),
    effectiveFrom: z
      .string()
      .regex(
        new RegExp(
          "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
        ),
      ),
    note: z.union([z.string().min(1).max(1000), z.null()]),
  }),
});

export type StoreProfilesRentSaveResponse = z.infer<
  typeof storeProfilesRentSaveResponseSchema
>;

export const storeProfilesRentVoidBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  expectedVersion: z.string().max(20).regex(new RegExp("^(0|[1-9]\\d*)$")),
  id: z.string().min(1).max(32),
  confirm: z.literal(true),
});

export type StoreProfilesRentVoidBody = z.infer<
  typeof storeProfilesRentVoidBodySchema
>;

export const storeProfilesRentVoidParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type StoreProfilesRentVoidParams = z.infer<
  typeof storeProfilesRentVoidParamsSchema
>;

export const storeProfilesRentVoidQuerySchema = z.strictObject({});

export type StoreProfilesRentVoidQuery = z.infer<
  typeof storeProfilesRentVoidQuerySchema
>;

export const storeProfilesRentVoidResponseSchema = z.strictObject({
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  version: z.string().max(20).regex(new RegExp("^(0|[1-9]\\d*)$")),
  record: z.strictObject({
    id: z.string().min(1).max(32),
    voidedAt: z.union([
      z
        .string()
        .regex(
          new RegExp(
            "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
          ),
        ),
      z.null(),
    ]),
    rentPerSqmDay: z
      .string()
      .regex(new RegExp("^(?:0|[1-9]\\d{0,7})(?:\\.\\d{1,4})?$")),
    effectiveFrom: z
      .string()
      .regex(
        new RegExp(
          "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
        ),
      ),
    note: z.union([z.string().min(1).max(1000), z.null()]),
  }),
});

export type StoreProfilesRentVoidResponse = z.infer<
  typeof storeProfilesRentVoidResponseSchema
>;

export const storeProfilesSaveBodySchema = z.strictObject({
  enterpriseKey: bStoreProfilesSaveSchema0Schema,
  storeId: bStoreProfilesSaveSchema1Schema,
  expectedVersion: bStoreProfilesSaveSchema2Schema,
  floorCount: bStoreProfilesSaveSchema4Schema,
  province: bStoreProfilesSaveSchema5Schema,
  city: bStoreProfilesSaveSchema6Schema,
  district: bStoreProfilesSaveSchema7Schema,
  streetAddress: bStoreProfilesSaveSchema8Schema,
  buildingName: bStoreProfilesSaveSchema9Schema,
  floorLabel: bStoreProfilesSaveSchema10Schema,
  unitLabel: bStoreProfilesSaveSchema11Schema,
  entranceNote: bStoreProfilesSaveSchema12Schema,
  latitude: bStoreProfilesSaveSchema13Schema,
  longitude: bStoreProfilesSaveSchema14Schema,
  coordinateSystem: bStoreProfilesSaveSchema15Schema,
});

export type StoreProfilesSaveBody = z.infer<typeof storeProfilesSaveBodySchema>;

export const storeProfilesSaveParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type StoreProfilesSaveParams = z.infer<
  typeof storeProfilesSaveParamsSchema
>;

export const storeProfilesSaveQuerySchema = z.strictObject({});

export type StoreProfilesSaveQuery = z.infer<
  typeof storeProfilesSaveQuerySchema
>;

export const storeProfilesSaveResponseSchema = z.strictObject({
  storeId: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    ),
  version: z.string().max(20).regex(new RegExp("^(0|[1-9]\\d*)$")),
  profile: z.strictObject({
    floorCount: rStoreProfilesSaveSchema0Schema,
    province: rStoreProfilesSaveSchema1Schema,
    city: rStoreProfilesSaveSchema2Schema,
    district: rStoreProfilesSaveSchema3Schema,
    streetAddress: rStoreProfilesSaveSchema4Schema,
    buildingName: rStoreProfilesSaveSchema5Schema,
    floorLabel: rStoreProfilesSaveSchema6Schema,
    unitLabel: rStoreProfilesSaveSchema7Schema,
    entranceNote: rStoreProfilesSaveSchema8Schema,
    latitude: rStoreProfilesSaveSchema9Schema,
    longitude: rStoreProfilesSaveSchema10Schema,
    coordinateSystem: rStoreProfilesSaveSchema11Schema,
  }),
});

export type StoreProfilesSaveResponse = z.infer<
  typeof storeProfilesSaveResponseSchema
>;

export const workflowsGetEnterpriseWorkflowBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  workflowType: z.enum([
    "meituan-daily-ingestion",
    "meituan-review-operations",
    "weekly-business-report",
  ]),
  lecaiAware: z.literal(true).optional(),
});

export type WorkflowsGetEnterpriseWorkflowBody = z.infer<
  typeof workflowsGetEnterpriseWorkflowBodySchema
>;

export const workflowsGetEnterpriseWorkflowParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type WorkflowsGetEnterpriseWorkflowParams = z.infer<
  typeof workflowsGetEnterpriseWorkflowParamsSchema
>;

export const workflowsGetEnterpriseWorkflowQuerySchema = z.strictObject({});

export type WorkflowsGetEnterpriseWorkflowQuery = z.infer<
  typeof workflowsGetEnterpriseWorkflowQuerySchema
>;

export const workflowsGetEnterpriseWorkflowResponseSchema = z.strictObject({
  capability: z.strictObject({
    id: z.string(),
    version: z.string(),
    configurationSchemaVersion: z
      .number()
      .int()
      .min(-9007199254740991)
      .max(9007199254740991),
    minimumLauncherVersion: z.string(),
    workflowMail: z.literal(false).optional(),
    lecai: z.boolean().optional(),
    serverWecom: z.boolean().optional(),
  }),
  workflowId: rWorkflowsGetEnterpriseWorkflowSchema0Schema,
  enterpriseKey: z.string(),
  workflowType: z.enum([
    "meituan-daily-ingestion",
    "meituan-review-operations",
    "weekly-business-report",
  ]),
  version: rWorkflowsGetEnterpriseWorkflowSchema1Schema,
  controlVersion: rWorkflowsGetEnterpriseWorkflowSchema1Schema,
  controlState: z.enum(["active", "paused", "revoked"]),
  assignmentEpoch: rWorkflowsGetEnterpriseWorkflowSchema1Schema,
  assignedInstallationId: z.union([z.string(), z.null()]),
  lease: z.strictObject({
    runId: z.union([z.string(), z.null()]),
    expiresAt: z.union([
      rWorkflowsGetEnterpriseWorkflowSchema2Schema,
      z.null(),
    ]),
  }),
  configuration: z.union([
    z.union([
      rWorkflowsGetEnterpriseWorkflowSchema3Schema,
      rWorkflowsGetEnterpriseWorkflowSchema27Schema,
      rWorkflowsGetEnterpriseWorkflowSchema42Schema,
    ]),
    z.null(),
  ]),
  integration: z.strictObject({
    orgId: z.string(),
    enterpriseKey: z.string(),
    version: rWorkflowsGetEnterpriseWorkflowSchema1Schema,
    schemaVersion: z
      .number()
      .int()
      .min(-9007199254740991)
      .max(9007199254740991),
    configuration: z.strictObject({
      schemaVersion: rWorkflowsGetEnterpriseWorkflowSchema48Schema,
      timezone: rWorkflowsGetEnterpriseWorkflowSchema49Schema,
      sourceAccounts: rWorkflowsGetEnterpriseWorkflowSchema50Schema,
      storeMappings: rWorkflowsGetEnterpriseWorkflowSchema52Schema,
      exclusions: rWorkflowsGetEnterpriseWorkflowSchema54Schema,
    }),
    orderScopeRequired: z.boolean(),
    updatedBy: z.string(),
    createdAt: rWorkflowsGetEnterpriseWorkflowSchema2Schema,
    updatedAt: rWorkflowsGetEnterpriseWorkflowSchema2Schema,
  }),
  lecaiDiscovery: z
    .union([
      z.strictObject({
        companyName: rWorkflowsGetEnterpriseWorkflowSchema11Schema,
        operatorName: z.string().min(1).max(128).optional(),
        discoveredAt: z
          .string()
          .regex(
            new RegExp(
              "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
            ),
          ),
        stores: z
          .array(rWorkflowsGetEnterpriseWorkflowSchema56Schema)
          .min(1)
          .max(1000),
        companyRef: rWorkflowsGetEnterpriseWorkflowSchema8Schema,
        installationId: z.string().min(1).max(64),
        deviceAlias: z.string(),
      }),
      z.null(),
    ])
    .optional(),
  serverWecomDiscovery: z
    .union([rWorkflowsGetEnterpriseWorkflowSchema57Schema, z.null()])
    .optional(),
  wecomDiscovery: z
    .union([rWorkflowsGetEnterpriseWorkflowSchema57Schema, z.null()])
    .optional(),
});

export type WorkflowsGetEnterpriseWorkflowResponse = z.infer<
  typeof workflowsGetEnterpriseWorkflowResponseSchema
>;

export const workflowsGetWorkflowStatusBodySchema = z.strictObject({
  lecaiAware: bWorkflowsGetWorkflowStatusSchema0Schema.optional(),
  workflowId: bWorkflowsGetWorkflowStatusSchema1Schema,
  runId: bWorkflowsGetWorkflowStatusSchema2Schema.optional(),
  limit: bWorkflowsGetWorkflowStatusSchema3Schema.optional(),
  cursor: bWorkflowsGetWorkflowStatusSchema4Schema.optional(),
  actionCursor: bWorkflowsGetWorkflowStatusSchema5Schema.optional(),
  migrationCursor: bWorkflowsGetWorkflowStatusSchema6Schema.optional(),
  summaryPage: bWorkflowsGetWorkflowStatusSchema7Schema.optional(),
});

export type WorkflowsGetWorkflowStatusBody = z.infer<
  typeof workflowsGetWorkflowStatusBodySchema
>;

export const workflowsGetWorkflowStatusParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type WorkflowsGetWorkflowStatusParams = z.infer<
  typeof workflowsGetWorkflowStatusParamsSchema
>;

export const workflowsGetWorkflowStatusQuerySchema = z.strictObject({});

export type WorkflowsGetWorkflowStatusQuery = z.infer<
  typeof workflowsGetWorkflowStatusQuerySchema
>;

export const workflowsGetWorkflowStatusResponseSchema = z.strictObject({
  capability: z.strictObject({
    id: z.string(),
    version: z.string(),
    configurationSchemaVersion: z
      .number()
      .int()
      .min(-9007199254740991)
      .max(9007199254740991),
    minimumLauncherVersion: z.string(),
    workflowMail: z.literal(false).optional(),
    lecai: z.boolean().optional(),
    serverWecom: z.boolean().optional(),
  }),
  workflowId: rWorkflowsGetWorkflowStatusSchema0Schema,
  enterpriseKey: z.string(),
  workflowType: rWorkflowsGetWorkflowStatusSchema1Schema,
  version: rWorkflowsGetWorkflowStatusSchema2Schema,
  controlVersion: rWorkflowsGetWorkflowStatusSchema2Schema,
  controlState: z.enum(["active", "paused", "revoked"]),
  assignmentEpoch: rWorkflowsGetWorkflowStatusSchema2Schema,
  assignedInstallationId: z.union([z.string(), z.null()]),
  lease: z.strictObject({
    runId: z.union([z.string(), z.null()]),
    expiresAt: z.union([rWorkflowsGetWorkflowStatusSchema3Schema, z.null()]),
  }),
  configuration: z.union([rWorkflowsGetWorkflowStatusSchema4Schema, z.null()]),
  integration: z.strictObject({
    orgId: z.string(),
    enterpriseKey: z.string(),
    version: rWorkflowsGetWorkflowStatusSchema2Schema,
    schemaVersion: z
      .number()
      .int()
      .min(-9007199254740991)
      .max(9007199254740991),
    configuration: rWorkflowsGetWorkflowStatusSchema50Schema,
    orderScopeRequired: z.boolean(),
    updatedBy: z.string(),
    createdAt: rWorkflowsGetWorkflowStatusSchema3Schema,
    updatedAt: rWorkflowsGetWorkflowStatusSchema3Schema,
  }),
  lecaiDiscovery: z
    .union([
      z.strictObject({
        companyName: rWorkflowsGetWorkflowStatusSchema13Schema,
        operatorName: z.string().min(1).max(128).optional(),
        discoveredAt: z
          .string()
          .regex(
            new RegExp(
              "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
            ),
          ),
        stores: z
          .array(rWorkflowsGetWorkflowStatusSchema59Schema)
          .min(1)
          .max(1000),
        companyRef: rWorkflowsGetWorkflowStatusSchema10Schema,
        installationId: z.string().min(1).max(64),
        deviceAlias: z.string(),
      }),
      z.null(),
    ])
    .optional(),
  serverWecomDiscovery: z
    .union([rWorkflowsGetWorkflowStatusSchema60Schema, z.null()])
    .optional(),
  wecomDiscovery: z
    .union([rWorkflowsGetWorkflowStatusSchema60Schema, z.null()])
    .optional(),
  observedAt: rWorkflowsGetWorkflowStatusSchema3Schema,
  expectedWindow: rWorkflowsGetWorkflowStatusSchema64Schema,
  possibleMissedWindow: z.boolean(),
  weeklyUpdates: z
    .array(
      z.strictObject({
        dataset: z.enum([
          "store_dish_catalog",
          "store_cost_cards",
          "dish_catalog",
          "cost_cards",
        ]),
        accountRef: z.string(),
        storeName: z.string().optional(),
        weekStart: z
          .string()
          .regex(
            new RegExp(
              "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
            ),
          ),
        status: z.enum(["due", "pending", "failed", "confirmed"]),
        actionId: rWorkflowsGetWorkflowStatusSchema0Schema.optional(),
        runId: rWorkflowsGetWorkflowStatusSchema0Schema.optional(),
        refreshId: rWorkflowsGetWorkflowStatusSchema0Schema.optional(),
        checkedAt: rWorkflowsGetWorkflowStatusSchema3Schema.optional(),
        lastConfirmedAt: rWorkflowsGetWorkflowStatusSchema3Schema.optional(),
      }),
    )
    .optional(),
  pendingActions: z.array(rWorkflowsGetWorkflowStatusSchema66Schema),
  nextActionCursor: z.union([z.string(), z.null()]),
  runActionRefs: z.array(rWorkflowsGetWorkflowStatusSchema66Schema).optional(),
  nextRunActionCursor: z.union([z.string(), z.null()]).optional(),
  migrations: z.array(
    z.strictObject({
      migrationId: z.string(),
      stage: z.enum([
        "preview",
        "validated",
        "imported",
        "host_switched",
        "verified",
      ]),
      version: z.number().int().min(-9007199254740991).max(9007199254740991),
      sourceSnapshotHash: rWorkflowsGetWorkflowStatusSchema67Schema,
      targetVersion: z
        .number()
        .int()
        .min(-9007199254740991)
        .max(9007199254740991),
      chunkCount: z.number().int().min(-9007199254740991).max(9007199254740991),
      recordCount: z
        .number()
        .int()
        .min(-9007199254740991)
        .max(9007199254740991),
      chunksDigest: z.union([
        rWorkflowsGetWorkflowStatusSchema67Schema,
        z.null(),
      ]),
      validatedChunks: z
        .number()
        .int()
        .min(-9007199254740991)
        .max(9007199254740991),
      importedChunks: z
        .number()
        .int()
        .min(-9007199254740991)
        .max(9007199254740991),
      createdAt: rWorkflowsGetWorkflowStatusSchema3Schema,
      updatedAt: rWorkflowsGetWorkflowStatusSchema3Schema,
      workflowIds: z.array(z.string()),
    }),
  ),
  nextMigrationCursor: z.union([z.string(), z.null()]),
  installations: z.array(
    z.strictObject({
      orgId: z.string(),
      workflowId: z.string(),
      installationId: z.string(),
      userAccountId: z.string(),
      version: z.number().int().min(-9007199254740991).max(9007199254740991),
      deviceAlias: z.string(),
      host: z.string(),
      platform: z.string(),
      launcherVersion: z.string(),
      workflowPackageVersion: z.string(),
      state: z.enum([
        "not_installed",
        "pending",
        "paused",
        "enabled",
        "revoked",
      ]),
      hostSnapshot: z.union([
        z.strictObject({
          host: rWorkflowsGetWorkflowStatusSchema68Schema,
          platform: rWorkflowsGetWorkflowStatusSchema69Schema,
          taskId: rWorkflowsGetWorkflowStatusSchema0Schema,
          projectRef: rWorkflowsGetWorkflowStatusSchema0Schema,
          cron: rWorkflowsGetWorkflowStatusSchema70Schema,
          timezone: rWorkflowsGetWorkflowStatusSchema71Schema,
          model: rWorkflowsGetWorkflowStatusSchema72Schema.optional(),
          reasoningEffort: rWorkflowsGetWorkflowStatusSchema73Schema.optional(),
          state: rWorkflowsGetWorkflowStatusSchema74Schema,
          verifiedAt: rWorkflowsGetWorkflowStatusSchema75Schema,
        }),
        z.null(),
      ]),
      readinessChecks: z.union([
        z.array(
          z.strictObject({
            capability: z.enum([
              "configuration",
              "permissions",
              "meituan_erp",
              "lecai",
              "meituan_reviews",
              "download",
              "workspace",
              "dependencies",
              "email_identity",
              "sent_mail_lookup",
              "wecom_cli",
              "wecom_identity",
              "wecom_targets",
              "host_schedule",
              "host_timezone",
              "host_model",
              "assignment",
              "file_format",
            ]),
            status: z.enum([
              "ready",
              "needs_configuration",
              "needs_login",
              "permission_denied",
              "unsupported",
              "unavailable",
            ]),
            nextStep: z.string().max(2000),
            checkedAt: z
              .string()
              .regex(
                new RegExp(
                  "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
                ),
              ),
            sampleStatus: z
              .enum(["verified", "no_sample", "not_checked"])
              .optional(),
          }),
        ),
        z.null(),
      ]),
      firstRunVerification: z.string(),
      lastCheckedAt: z.union([
        rWorkflowsGetWorkflowStatusSchema3Schema,
        z.null(),
      ]),
      createdAt: rWorkflowsGetWorkflowStatusSchema3Schema,
      updatedAt: rWorkflowsGetWorkflowStatusSchema3Schema,
    }),
  ),
  runs: z.array(
    z.strictObject({
      attendanceCounts: z
        .strictObject({
          created: z.number().int().min(0).max(9007199254740991),
          linked: z.number().int().min(0).max(9007199254740991),
          pending: z.number().int().min(0).max(9007199254740991),
          incomplete: z.number().int().min(0).max(9007199254740991),
        })
        .optional(),
      id: z.string(),
      orgId: z.string(),
      workflowId: z.string(),
      installationId: z.string(),
      userAccountId: z.string(),
      configurationVersion: z
        .number()
        .int()
        .min(-9007199254740991)
        .max(9007199254740991),
      integrationVersion: z
        .number()
        .int()
        .min(-9007199254740991)
        .max(9007199254740991),
      controlVersion: z
        .number()
        .int()
        .min(-9007199254740991)
        .max(9007199254740991),
      assignmentEpoch: z
        .number()
        .int()
        .min(-9007199254740991)
        .max(9007199254740991),
      workflowPackageVersion: z.string(),
      startDate: rWorkflowsGetWorkflowStatusSchema3Schema,
      endDate: rWorkflowsGetWorkflowStatusSchema3Schema,
      mode: z.string(),
      phase: z.string(),
      status: z.enum([
        "running",
        "succeeded",
        "partial",
        "needs_attention",
        "failed",
        "unknown",
      ]),
      snapshot: z.strictObject({
        workflowType: rWorkflowsGetWorkflowStatusSchema1Schema,
        window: rWorkflowsGetWorkflowStatusSchema64Schema,
        executionDate: rWorkflowsGetWorkflowStatusSchema76Schema.optional(),
        lecaiWindow: rWorkflowsGetWorkflowStatusSchema77Schema.optional(),
        weekStart: rWorkflowsGetWorkflowStatusSchema78Schema.optional(),
        refreshId: rWorkflowsGetWorkflowStatusSchema79Schema.optional(),
        integrationVersion: rWorkflowsGetWorkflowStatusSchema2Schema,
        configurationVersion: rWorkflowsGetWorkflowStatusSchema2Schema,
        workflowPackageVersion: rWorkflowsGetWorkflowStatusSchema80Schema,
        integration: rWorkflowsGetWorkflowStatusSchema50Schema,
        configuration: rWorkflowsGetWorkflowStatusSchema4Schema,
      }),
      summary: z.union([
        z.strictObject({
          phase: rWorkflowsGetWorkflowStatusSchema81Schema,
          status: rWorkflowsGetWorkflowStatusSchema82Schema,
          observations: rWorkflowsGetWorkflowStatusSchema83Schema,
          unresolved: rWorkflowsGetWorkflowStatusSchema90Schema,
          cleanup: rWorkflowsGetWorkflowStatusSchema92Schema,
        }),
        z.null(),
      ]),
      summaryPage: z
        .strictObject({
          summaryHash: rWorkflowsGetWorkflowStatusSchema67Schema,
          offset: z.number().int().min(0).lt(204800),
          totalItems: z.number().int().max(204800).gt(0),
          nextOffset: z.union([z.number().int().gt(0).lt(204800), z.null()]),
        })
        .optional(),
      wecomHandoff: z
        .strictObject({
          state: z.enum([
            "pending",
            "accepted",
            "confirmed",
            "partial",
            "unknown",
            "blocked",
          ]),
          artifactHash: rWorkflowsGetWorkflowStatusSchema67Schema.optional(),
          parts: z.array(rWorkflowsGetWorkflowStatusSchema93Schema).max(100),
        })
        .optional(),
      startedAt: rWorkflowsGetWorkflowStatusSchema3Schema,
      renewedAt: rWorkflowsGetWorkflowStatusSchema3Schema,
      finishedAt: z.union([rWorkflowsGetWorkflowStatusSchema3Schema, z.null()]),
      retainUntil: rWorkflowsGetWorkflowStatusSchema3Schema,
      runId: z.string(),
    }),
  ),
  nextCursor: z.union([z.string(), z.null()]),
});

export type WorkflowsGetWorkflowStatusResponse = z.infer<
  typeof workflowsGetWorkflowStatusResponseSchema
>;

export const workflowsListEnterpriseWorkflowsBodySchema = z.strictObject({
  lecaiAware: z.literal(true).optional(),
  enterpriseKey: z.string().min(1).max(128).optional(),
  limit: z.number().int().min(1).max(100).optional(),
  cursor: z
    .string()
    .min(1)
    .max(64)
    .regex(new RegExp("^[A-Za-z0-9_-]+$"))
    .optional(),
});

export type WorkflowsListEnterpriseWorkflowsBody = z.infer<
  typeof workflowsListEnterpriseWorkflowsBodySchema
>;

export const workflowsListEnterpriseWorkflowsParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type WorkflowsListEnterpriseWorkflowsParams = z.infer<
  typeof workflowsListEnterpriseWorkflowsParamsSchema
>;

export const workflowsListEnterpriseWorkflowsQuerySchema = z.strictObject({});

export type WorkflowsListEnterpriseWorkflowsQuery = z.infer<
  typeof workflowsListEnterpriseWorkflowsQuerySchema
>;

export const workflowsListEnterpriseWorkflowsResponseSchema = z.strictObject({
  capability: rWorkflowsListEnterpriseWorkflowsSchema0Schema,
  needsConfiguration: z.boolean(),
  setupUrl: z.string(),
  workflows: z.array(
    z.strictObject({
      capability: rWorkflowsListEnterpriseWorkflowsSchema0Schema,
      workflowId: rWorkflowsListEnterpriseWorkflowsSchema1Schema,
      enterpriseKey: z.string(),
      workflowType: z.enum([
        "meituan-daily-ingestion",
        "meituan-review-operations",
        "weekly-business-report",
      ]),
      version: rWorkflowsListEnterpriseWorkflowsSchema2Schema,
      controlVersion: rWorkflowsListEnterpriseWorkflowsSchema2Schema,
      controlState: z.enum(["active", "paused", "revoked"]),
      assignmentEpoch: rWorkflowsListEnterpriseWorkflowsSchema2Schema,
      assignedInstallationId: z.union([z.string(), z.null()]),
      lease: z.strictObject({
        runId: z.union([z.string(), z.null()]),
        expiresAt: z.union([
          rWorkflowsListEnterpriseWorkflowsSchema3Schema,
          z.null(),
        ]),
      }),
      configuration: z.union([
        z.union([
          rWorkflowsListEnterpriseWorkflowsSchema4Schema,
          rWorkflowsListEnterpriseWorkflowsSchema28Schema,
          rWorkflowsListEnterpriseWorkflowsSchema43Schema,
        ]),
        z.null(),
      ]),
      integration: z.strictObject({
        orgId: z.string(),
        enterpriseKey: z.string(),
        version: rWorkflowsListEnterpriseWorkflowsSchema2Schema,
        schemaVersion: z
          .number()
          .int()
          .min(-9007199254740991)
          .max(9007199254740991),
        configuration: z.strictObject({
          schemaVersion: rWorkflowsListEnterpriseWorkflowsSchema49Schema,
          timezone: rWorkflowsListEnterpriseWorkflowsSchema50Schema,
          sourceAccounts: rWorkflowsListEnterpriseWorkflowsSchema51Schema,
          storeMappings: rWorkflowsListEnterpriseWorkflowsSchema53Schema,
          exclusions: rWorkflowsListEnterpriseWorkflowsSchema55Schema,
        }),
        orderScopeRequired: z.boolean(),
        updatedBy: z.string(),
        createdAt: rWorkflowsListEnterpriseWorkflowsSchema3Schema,
        updatedAt: rWorkflowsListEnterpriseWorkflowsSchema3Schema,
      }),
      lecaiDiscovery: z
        .union([
          z.strictObject({
            companyName: rWorkflowsListEnterpriseWorkflowsSchema12Schema,
            operatorName: z.string().min(1).max(128).optional(),
            discoveredAt: z
              .string()
              .regex(
                new RegExp(
                  "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
                ),
              ),
            stores: z
              .array(rWorkflowsListEnterpriseWorkflowsSchema57Schema)
              .min(1)
              .max(1000),
            companyRef: rWorkflowsListEnterpriseWorkflowsSchema9Schema,
            installationId: z.string().min(1).max(64),
            deviceAlias: z.string(),
          }),
          z.null(),
        ])
        .optional(),
      serverWecomDiscovery: z
        .union([rWorkflowsListEnterpriseWorkflowsSchema58Schema, z.null()])
        .optional(),
      wecomDiscovery: z
        .union([rWorkflowsListEnterpriseWorkflowsSchema58Schema, z.null()])
        .optional(),
    }),
  ),
  nextCursor: z.union([z.string(), z.null()]),
});

export type WorkflowsListEnterpriseWorkflowsResponse = z.infer<
  typeof workflowsListEnterpriseWorkflowsResponseSchema
>;

export const workflowsManageWorkflowInstallationBodySchema = z.strictObject({
  workflowId: bWorkflowsManageWorkflowInstallationSchema0Schema,
  operation: z.union([
    z.strictObject({
      kind: z.literal("migration_append"),
      migrationId: bWorkflowsManageWorkflowInstallationSchema0Schema,
      expectedVersion: bWorkflowsManageWorkflowInstallationSchema1Schema,
      sequence: bWorkflowsManageWorkflowInstallationSchema1Schema,
      chunk: z
        .array(bWorkflowsManageWorkflowInstallationSchema2Schema)
        .min(1)
        .max(3),
      chunkHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
    }),
    z.strictObject({
      kind: z.literal("migration_seal"),
      migrationId: bWorkflowsManageWorkflowInstallationSchema0Schema,
      expectedVersion: bWorkflowsManageWorkflowInstallationSchema1Schema,
      chunkCount: z.number().int().min(1).max(9007199254740991),
      recordCount: z.number().int().min(0).max(9007199254740991),
      chunksDigest: bWorkflowsManageWorkflowInstallationSchema5Schema,
    }),
    z.strictObject({
      kind: z.literal("migration_get"),
      migrationId: bWorkflowsManageWorkflowInstallationSchema0Schema,
      cursor: bWorkflowsManageWorkflowInstallationSchema1Schema.optional(),
      limit: z.literal(1).optional(),
    }),
    z.strictObject({
      kind: z.literal("register"),
      installation: z.strictObject({
        installationId: bWorkflowsManageWorkflowInstallationSchema0Schema,
        deviceAlias: bWorkflowsManageWorkflowInstallationSchema9Schema,
        host: z.enum(["codex", "workbuddy"]),
        platform: z.enum(["macos", "windows"]),
        launcherVersion: z.string().regex(new RegExp("^\\d+\\.\\d+\\.\\d+$")),
        workflowPackageVersion: z
          .string()
          .regex(new RegExp("^\\d+\\.\\d+\\.\\d+$")),
        hostSnapshot:
          bWorkflowsManageWorkflowInstallationSchema69Schema.optional(),
      }),
    }),
    z.strictObject({
      kind: z.literal("record_checks"),
      expectedVersion:
        bWorkflowsManageWorkflowInstallationSchema1Schema.optional(),
      installationId: bWorkflowsManageWorkflowInstallationSchema0Schema,
      checks: z
        .array(bWorkflowsManageWorkflowInstallationSchema78Schema)
        .max(100),
      firstRunVerification: z.enum([
        "not_run",
        "verified",
        "failed",
        "partial",
      ]),
      lecaiDiscovery: z
        .strictObject({
          companyName: bWorkflowsManageWorkflowInstallationSchema79Schema,
          operatorName:
            bWorkflowsManageWorkflowInstallationSchema80Schema.optional(),
          discoveredAt: bWorkflowsManageWorkflowInstallationSchema81Schema,
          stores: bWorkflowsManageWorkflowInstallationSchema82Schema,
        })
        .optional(),
      wecomDiscovery: z
        .strictObject({
          discoveredAt: bWorkflowsManageWorkflowInstallationSchema85Schema,
          bots: bWorkflowsManageWorkflowInstallationSchema86Schema,
        })
        .optional(),
    }),
    z.strictObject({
      kind: z.literal("record_host"),
      installationId: bWorkflowsManageWorkflowInstallationSchema0Schema,
      hostSnapshot: bWorkflowsManageWorkflowInstallationSchema69Schema,
    }),
    z.strictObject({
      kind: z.literal("prepare_takeover"),
      installationId: bWorkflowsManageWorkflowInstallationSchema0Schema,
      expectedAssignmentEpoch:
        bWorkflowsManageWorkflowInstallationSchema1Schema,
      oldHostState: z.enum(["paused", "unavailable"]),
    }),
    z.strictObject({
      kind: z.literal("takeover"),
      installationId: bWorkflowsManageWorkflowInstallationSchema0Schema,
      expectedAssignmentEpoch:
        bWorkflowsManageWorkflowInstallationSchema1Schema,
      previewId: bWorkflowsManageWorkflowInstallationSchema0Schema,
      confirmationDigest: bWorkflowsManageWorkflowInstallationSchema5Schema,
    }),
    z.strictObject({
      kind: z.literal("set_state"),
      installationId: bWorkflowsManageWorkflowInstallationSchema0Schema,
      expectedVersion: bWorkflowsManageWorkflowInstallationSchema1Schema,
      state: z.enum(["paused", "enabled", "revoked"]),
      reason: z.string().min(1).max(2000),
    }),
    z.strictObject({
      kind: z.literal("migration_preview"),
      manifest: z.strictObject({
        sourceSnapshotHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
        targetVersion: bWorkflowsManageWorkflowInstallationSchema1Schema,
        integration: bWorkflowsManageWorkflowInstallationSchema90Schema,
        workflows: bWorkflowsManageWorkflowInstallationSchema99Schema,
      }),
    }),
    z.strictObject({
      kind: z.literal("migration_advance"),
      migrationId: bWorkflowsManageWorkflowInstallationSchema0Schema,
      sourceSnapshotHash: bWorkflowsManageWorkflowInstallationSchema5Schema,
      expectedVersion: bWorkflowsManageWorkflowInstallationSchema1Schema,
      stage: z.enum(["validated", "imported", "host_switched", "verified"]),
      confirmationDigest: bWorkflowsManageWorkflowInstallationSchema5Schema,
    }),
  ]),
});

export type WorkflowsManageWorkflowInstallationBody = z.infer<
  typeof workflowsManageWorkflowInstallationBodySchema
>;

export const workflowsManageWorkflowInstallationParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type WorkflowsManageWorkflowInstallationParams = z.infer<
  typeof workflowsManageWorkflowInstallationParamsSchema
>;

export const workflowsManageWorkflowInstallationQuerySchema = z.strictObject(
  {},
);

export type WorkflowsManageWorkflowInstallationQuery = z.infer<
  typeof workflowsManageWorkflowInstallationQuerySchema
>;

export const workflowsManageWorkflowInstallationResponseSchema = z.union([
  z.strictObject({
    id: rWorkflowsManageWorkflowInstallationSchema0Schema,
    migrationId: rWorkflowsManageWorkflowInstallationSchema1Schema,
    orgId: rWorkflowsManageWorkflowInstallationSchema2Schema,
    enterpriseKey: rWorkflowsManageWorkflowInstallationSchema3Schema,
    sourceSnapshotHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
    targetVersion: rWorkflowsManageWorkflowInstallationSchema5Schema,
    version: rWorkflowsManageWorkflowInstallationSchema6Schema,
    stage: rWorkflowsManageWorkflowInstallationSchema7Schema,
    manifest: rWorkflowsManageWorkflowInstallationSchema8Schema,
    confirmationDigest: rWorkflowsManageWorkflowInstallationSchema4Schema,
    createdBy: rWorkflowsManageWorkflowInstallationSchema126Schema,
    createdAt: rWorkflowsManageWorkflowInstallationSchema127Schema,
    updatedAt: rWorkflowsManageWorkflowInstallationSchema127Schema,
    sealedAt: rWorkflowsManageWorkflowInstallationSchema128Schema,
    chunkCount: rWorkflowsManageWorkflowInstallationSchema129Schema,
    recordCount: rWorkflowsManageWorkflowInstallationSchema130Schema,
    chunksDigest: rWorkflowsManageWorkflowInstallationSchema131Schema,
    importedChunks: rWorkflowsManageWorkflowInstallationSchema132Schema,
    validatedChunks: rWorkflowsManageWorkflowInstallationSchema133Schema,
    targetVersions: rWorkflowsManageWorkflowInstallationSchema134Schema,
    chunks: z.array(
      z.strictObject({
        sequence: z.number().int().min(-9007199254740991).max(9007199254740991),
        chunk: z
          .array(rWorkflowsManageWorkflowInstallationSchema135Schema)
          .min(1)
          .max(3),
        chunkHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
        recordCount: z
          .number()
          .int()
          .min(-9007199254740991)
          .max(9007199254740991),
        importedAt: z.union([
          rWorkflowsManageWorkflowInstallationSchema127Schema,
          z.null(),
        ]),
      }),
    ),
    nextCursor: z.union([
      z.number().int().min(-9007199254740991).max(9007199254740991),
      z.null(),
    ]),
  }),
  z.strictObject({
    id: rWorkflowsManageWorkflowInstallationSchema0Schema,
    migrationId: rWorkflowsManageWorkflowInstallationSchema1Schema,
    orgId: rWorkflowsManageWorkflowInstallationSchema2Schema,
    enterpriseKey: rWorkflowsManageWorkflowInstallationSchema3Schema,
    sourceSnapshotHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
    targetVersion: rWorkflowsManageWorkflowInstallationSchema5Schema,
    version: rWorkflowsManageWorkflowInstallationSchema6Schema,
    stage: rWorkflowsManageWorkflowInstallationSchema7Schema,
    manifest: rWorkflowsManageWorkflowInstallationSchema8Schema,
    confirmationDigest: rWorkflowsManageWorkflowInstallationSchema4Schema,
    createdBy: rWorkflowsManageWorkflowInstallationSchema126Schema,
    createdAt: rWorkflowsManageWorkflowInstallationSchema127Schema,
    updatedAt: rWorkflowsManageWorkflowInstallationSchema127Schema,
    sealedAt: rWorkflowsManageWorkflowInstallationSchema128Schema,
    chunkCount: rWorkflowsManageWorkflowInstallationSchema129Schema,
    recordCount: rWorkflowsManageWorkflowInstallationSchema130Schema,
    chunksDigest: rWorkflowsManageWorkflowInstallationSchema131Schema,
    importedChunks: rWorkflowsManageWorkflowInstallationSchema132Schema,
    validatedChunks: rWorkflowsManageWorkflowInstallationSchema133Schema,
    targetVersions: rWorkflowsManageWorkflowInstallationSchema134Schema,
    complete: z.boolean(),
    nextSequence: z.union([
      z.number().int().min(-9007199254740991).max(9007199254740991),
      z.null(),
    ]),
  }),
  z.strictObject({
    previewId: rWorkflowsManageWorkflowInstallationSchema26Schema,
    confirmationDigest: rWorkflowsManageWorkflowInstallationSchema4Schema,
    kind: z.literal("takeover"),
    installationId: z.string(),
    assignmentEpoch: z
      .number()
      .int()
      .min(-9007199254740991)
      .max(9007199254740991),
    oldInstallationId: z.union([z.string(), z.null()]),
    oldHostState: z.enum(["paused", "unavailable"]),
    unknownActionIds: z.array(z.string()),
    unknownActionCount: z
      .number()
      .int()
      .min(-9007199254740991)
      .max(9007199254740991),
    unknownLatestChange: z.union([z.string(), z.null()]),
    leaseExpiresAt: z.union([
      rWorkflowsManageWorkflowInstallationSchema127Schema,
      z.null(),
    ]),
  }),
  z.strictObject({
    workflowId: z.string(),
    assignmentEpoch: z
      .number()
      .int()
      .min(-9007199254740991)
      .max(9007199254740991),
    installationId: z.string(),
    unresolvedActionIds: z.array(z.string()),
    unresolvedActionCount: z
      .number()
      .int()
      .min(-9007199254740991)
      .max(9007199254740991),
    nextActionCursor: z.union([z.string(), z.null()]),
  }),
  z.strictObject({
    id: rWorkflowsManageWorkflowInstallationSchema0Schema,
    migrationId: rWorkflowsManageWorkflowInstallationSchema1Schema,
    orgId: rWorkflowsManageWorkflowInstallationSchema2Schema,
    enterpriseKey: rWorkflowsManageWorkflowInstallationSchema3Schema,
    sourceSnapshotHash: rWorkflowsManageWorkflowInstallationSchema4Schema,
    targetVersion: rWorkflowsManageWorkflowInstallationSchema5Schema,
    version: rWorkflowsManageWorkflowInstallationSchema6Schema,
    stage: rWorkflowsManageWorkflowInstallationSchema7Schema,
    manifest: rWorkflowsManageWorkflowInstallationSchema8Schema,
    confirmationDigest: rWorkflowsManageWorkflowInstallationSchema4Schema,
    createdBy: rWorkflowsManageWorkflowInstallationSchema126Schema,
    createdAt: rWorkflowsManageWorkflowInstallationSchema127Schema,
    updatedAt: rWorkflowsManageWorkflowInstallationSchema127Schema,
    sealedAt: rWorkflowsManageWorkflowInstallationSchema128Schema,
    chunkCount: rWorkflowsManageWorkflowInstallationSchema129Schema,
    recordCount: rWorkflowsManageWorkflowInstallationSchema130Schema,
    chunksDigest: rWorkflowsManageWorkflowInstallationSchema131Schema,
    importedChunks: rWorkflowsManageWorkflowInstallationSchema132Schema,
    validatedChunks: rWorkflowsManageWorkflowInstallationSchema133Schema,
    targetVersions: rWorkflowsManageWorkflowInstallationSchema134Schema,
  }),
  z.strictObject({
    orgId: z.string(),
    workflowId: z.string(),
    installationId: z.string(),
    userAccountId: z.string(),
    version: z.number().int().min(-9007199254740991).max(9007199254740991),
    deviceAlias: z.string(),
    host: z.string(),
    platform: z.string(),
    launcherVersion: z.string(),
    workflowPackageVersion: z.string(),
    state: z.enum(["not_installed", "pending", "paused", "enabled", "revoked"]),
    hostSnapshot: z.union([
      rWorkflowsManageWorkflowInstallationSchema66Schema,
      z.null(),
    ]),
    readinessChecks: z.union([
      z.array(
        z.strictObject({
          capability: z.enum([
            "configuration",
            "permissions",
            "meituan_erp",
            "lecai",
            "meituan_reviews",
            "download",
            "workspace",
            "dependencies",
            "email_identity",
            "sent_mail_lookup",
            "wecom_cli",
            "wecom_identity",
            "wecom_targets",
            "host_schedule",
            "host_timezone",
            "host_model",
            "assignment",
            "file_format",
          ]),
          status: z.enum([
            "ready",
            "needs_configuration",
            "needs_login",
            "permission_denied",
            "unsupported",
            "unavailable",
          ]),
          nextStep: z.string().max(2000),
          checkedAt: z
            .string()
            .regex(
              new RegExp(
                "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
              ),
            ),
          sampleStatus: z
            .enum(["verified", "no_sample", "not_checked"])
            .optional(),
        }),
      ),
      z.null(),
    ]),
    firstRunVerification: z.string(),
    lastCheckedAt: z.union([
      rWorkflowsManageWorkflowInstallationSchema127Schema,
      z.null(),
    ]),
    createdAt: rWorkflowsManageWorkflowInstallationSchema127Schema,
    updatedAt: rWorkflowsManageWorkflowInstallationSchema127Schema,
  }),
]);

export type WorkflowsManageWorkflowInstallationResponse = z.infer<
  typeof workflowsManageWorkflowInstallationResponseSchema
>;

export const workflowsManageWorkflowRunBodySchema = z.strictObject({
  workflowId: bWorkflowsManageWorkflowRunSchema0Schema,
  operation: z.union([
    z.strictObject({
      kind: z.literal("prepare_backfill"),
      refreshWeekly: z.literal(true).optional(),
      installationId: bWorkflowsManageWorkflowRunSchema0Schema,
      assignmentEpoch: bWorkflowsManageWorkflowRunSchema1Schema,
      window: bWorkflowsManageWorkflowRunSchema2Schema,
      reason: z.string().min(1).max(2000),
    }),
    z.strictObject({
      kind: bWorkflowsManageWorkflowRunSchema4Schema,
      installationId: bWorkflowsManageWorkflowRunSchema0Schema,
      assignmentEpoch: bWorkflowsManageWorkflowRunSchema1Schema,
      expectedConfigurationVersion: bWorkflowsManageWorkflowRunSchema1Schema,
      expectedIntegrationVersion: bWorkflowsManageWorkflowRunSchema1Schema,
      expectedControlVersion: bWorkflowsManageWorkflowRunSchema1Schema,
      workflowPackageVersion: bWorkflowsManageWorkflowRunSchema5Schema,
      window: bWorkflowsManageWorkflowRunSchema2Schema,
      mode: bWorkflowsManageWorkflowRunSchema6Schema,
      backfillConfirmationDigest:
        bWorkflowsManageWorkflowRunSchema7Schema.optional(),
    }),
    z.strictObject({
      kind: z.literal("renew"),
      installationId: bWorkflowsManageWorkflowRunSchema0Schema,
      runId: bWorkflowsManageWorkflowRunSchema0Schema,
      assignmentEpoch: bWorkflowsManageWorkflowRunSchema1Schema,
      controlVersion: bWorkflowsManageWorkflowRunSchema1Schema,
    }),
    z.strictObject({
      kind: z.literal("resume"),
      installationId: bWorkflowsManageWorkflowRunSchema0Schema,
      runId: bWorkflowsManageWorkflowRunSchema0Schema,
      assignmentEpoch: bWorkflowsManageWorkflowRunSchema1Schema,
      controlVersion: bWorkflowsManageWorkflowRunSchema1Schema,
    }),
    z.strictObject({
      kind: z.literal("handoff_review"),
      installationId: bWorkflowsManageWorkflowRunSchema0Schema,
      runId: bWorkflowsManageWorkflowRunSchema0Schema,
      assignmentEpoch: bWorkflowsManageWorkflowRunSchema1Schema,
      controlVersion: bWorkflowsManageWorkflowRunSchema1Schema,
      syncActionId: bWorkflowsManageWorkflowRunSchema0Schema,
      recordId: bWorkflowsManageWorkflowRunSchema0Schema,
      feedbackId: bWorkflowsManageWorkflowRunSchema9Schema,
      draft: bWorkflowsManageWorkflowRunSchema10Schema,
      additionalDrafts: z
        .array(bWorkflowsManageWorkflowRunSchema11Schema)
        .min(1)
        .max(19)
        .optional(),
    }),
    z.strictObject({
      kind: z.literal("check_actions"),
      installationId: bWorkflowsManageWorkflowRunSchema0Schema,
      runId: bWorkflowsManageWorkflowRunSchema0Schema,
      assignmentEpoch: bWorkflowsManageWorkflowRunSchema1Schema,
      controlVersion: bWorkflowsManageWorkflowRunSchema1Schema,
      actions: z
        .array(bWorkflowsManageWorkflowRunSchema12Schema)
        .min(1)
        .max(100),
    }),
    z.strictObject({
      kind: z.literal("record_summary"),
      installationId: bWorkflowsManageWorkflowRunSchema0Schema,
      runId: bWorkflowsManageWorkflowRunSchema0Schema,
      assignmentEpoch: bWorkflowsManageWorkflowRunSchema1Schema,
      controlVersion: bWorkflowsManageWorkflowRunSchema1Schema,
      summary: bWorkflowsManageWorkflowRunSchema36Schema,
      summaryBatch: bWorkflowsManageWorkflowRunSchema49Schema.optional(),
    }),
    z.strictObject({
      kind: z.literal("finish"),
      installationId: bWorkflowsManageWorkflowRunSchema0Schema,
      runId: bWorkflowsManageWorkflowRunSchema0Schema,
      assignmentEpoch: bWorkflowsManageWorkflowRunSchema1Schema,
      controlVersion: bWorkflowsManageWorkflowRunSchema1Schema,
      summaryBatch: bWorkflowsManageWorkflowRunSchema49Schema.optional(),
      summary: bWorkflowsManageWorkflowRunSchema36Schema,
    }),
    z.strictObject({
      kind: z.literal("release"),
      installationId: bWorkflowsManageWorkflowRunSchema0Schema,
      runId: bWorkflowsManageWorkflowRunSchema0Schema,
      assignmentEpoch: bWorkflowsManageWorkflowRunSchema1Schema,
      controlVersion: bWorkflowsManageWorkflowRunSchema1Schema,
    }),
  ]),
});

export type WorkflowsManageWorkflowRunBody = z.infer<
  typeof workflowsManageWorkflowRunBodySchema
>;

export const workflowsManageWorkflowRunParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type WorkflowsManageWorkflowRunParams = z.infer<
  typeof workflowsManageWorkflowRunParamsSchema
>;

export const workflowsManageWorkflowRunQuerySchema = z.strictObject({});

export type WorkflowsManageWorkflowRunQuery = z.infer<
  typeof workflowsManageWorkflowRunQuerySchema
>;

export const workflowsManageWorkflowRunResponseSchema = z.union([
  z.strictObject({
    runId: rWorkflowsManageWorkflowRunSchema0Schema,
    summaryBatch: z.strictObject({
      summaryHash: rWorkflowsManageWorkflowRunSchema1Schema,
      index: rWorkflowsManageWorkflowRunSchema2Schema,
      pageCount: rWorkflowsManageWorkflowRunSchema3Schema,
      totalItems: rWorkflowsManageWorkflowRunSchema4Schema,
      target: rWorkflowsManageWorkflowRunSchema5Schema,
    }),
  }),
  z.strictObject({
    previewId: rWorkflowsManageWorkflowRunSchema0Schema,
    confirmationDigest: rWorkflowsManageWorkflowRunSchema1Schema,
    window: rWorkflowsManageWorkflowRunSchema6Schema,
    expiresAt: rWorkflowsManageWorkflowRunSchema8Schema,
  }),
  z.strictObject({
    attendanceCounts: rWorkflowsManageWorkflowRunSchema9Schema.optional(),
    id: rWorkflowsManageWorkflowRunSchema10Schema,
    orgId: rWorkflowsManageWorkflowRunSchema11Schema,
    workflowId: rWorkflowsManageWorkflowRunSchema12Schema,
    installationId: rWorkflowsManageWorkflowRunSchema13Schema,
    userAccountId: rWorkflowsManageWorkflowRunSchema14Schema,
    configurationVersion: rWorkflowsManageWorkflowRunSchema15Schema,
    integrationVersion: rWorkflowsManageWorkflowRunSchema16Schema,
    controlVersion: rWorkflowsManageWorkflowRunSchema17Schema,
    assignmentEpoch: rWorkflowsManageWorkflowRunSchema18Schema,
    workflowPackageVersion: rWorkflowsManageWorkflowRunSchema19Schema,
    startDate: rWorkflowsManageWorkflowRunSchema8Schema,
    endDate: rWorkflowsManageWorkflowRunSchema8Schema,
    mode: rWorkflowsManageWorkflowRunSchema20Schema,
    phase: rWorkflowsManageWorkflowRunSchema21Schema,
    status: rWorkflowsManageWorkflowRunSchema22Schema,
    snapshot: rWorkflowsManageWorkflowRunSchema23Schema,
    summary: rWorkflowsManageWorkflowRunSchema84Schema,
    summaryPage: rWorkflowsManageWorkflowRunSchema97Schema.optional(),
    wecomHandoff: rWorkflowsManageWorkflowRunSchema98Schema.optional(),
    startedAt: rWorkflowsManageWorkflowRunSchema8Schema,
    renewedAt: rWorkflowsManageWorkflowRunSchema8Schema,
    finishedAt: rWorkflowsManageWorkflowRunSchema100Schema,
    retainUntil: rWorkflowsManageWorkflowRunSchema8Schema,
    runId: rWorkflowsManageWorkflowRunSchema101Schema,
    leaseExpiresAt: rWorkflowsManageWorkflowRunSchema8Schema,
    renewAfterSeconds: z
      .number()
      .int()
      .min(-9007199254740991)
      .max(9007199254740991),
  }),
  z.strictObject({
    released: z.literal(true),
    runId: z.string(),
  }),
  z.strictObject({
    allowed: z.literal(true),
    intentRequired: z.literal(true),
  }),
  z.strictObject({
    attendanceCounts: rWorkflowsManageWorkflowRunSchema9Schema.optional(),
    id: rWorkflowsManageWorkflowRunSchema10Schema,
    orgId: rWorkflowsManageWorkflowRunSchema11Schema,
    workflowId: rWorkflowsManageWorkflowRunSchema12Schema,
    installationId: rWorkflowsManageWorkflowRunSchema13Schema,
    userAccountId: rWorkflowsManageWorkflowRunSchema14Schema,
    configurationVersion: rWorkflowsManageWorkflowRunSchema15Schema,
    integrationVersion: rWorkflowsManageWorkflowRunSchema16Schema,
    controlVersion: rWorkflowsManageWorkflowRunSchema17Schema,
    assignmentEpoch: rWorkflowsManageWorkflowRunSchema18Schema,
    workflowPackageVersion: rWorkflowsManageWorkflowRunSchema19Schema,
    startDate: rWorkflowsManageWorkflowRunSchema8Schema,
    endDate: rWorkflowsManageWorkflowRunSchema8Schema,
    mode: rWorkflowsManageWorkflowRunSchema20Schema,
    phase: rWorkflowsManageWorkflowRunSchema21Schema,
    status: rWorkflowsManageWorkflowRunSchema22Schema,
    snapshot: rWorkflowsManageWorkflowRunSchema23Schema,
    summary: rWorkflowsManageWorkflowRunSchema84Schema,
    summaryPage: rWorkflowsManageWorkflowRunSchema97Schema.optional(),
    wecomHandoff: rWorkflowsManageWorkflowRunSchema98Schema.optional(),
    startedAt: rWorkflowsManageWorkflowRunSchema8Schema,
    renewedAt: rWorkflowsManageWorkflowRunSchema8Schema,
    finishedAt: rWorkflowsManageWorkflowRunSchema100Schema,
    retainUntil: rWorkflowsManageWorkflowRunSchema8Schema,
    runId: rWorkflowsManageWorkflowRunSchema101Schema,
  }),
]);

export type WorkflowsManageWorkflowRunResponse = z.infer<
  typeof workflowsManageWorkflowRunResponseSchema
>;

export const workflowsPrepareEnterpriseWorkflowChangeBodySchema =
  z.strictObject({
    enterpriseKey: z.string().min(1).max(128),
    workflowType: z.enum([
      "meituan-daily-ingestion",
      "meituan-review-operations",
      "weekly-business-report",
    ]),
    lecaiAware: z.literal(true).optional(),
    expectedVersion: bWorkflowsPrepareEnterpriseWorkflowChangeSchema0Schema,
    expectedIntegrationVersion:
      bWorkflowsPrepareEnterpriseWorkflowChangeSchema0Schema,
    expectedControlVersion:
      bWorkflowsPrepareEnterpriseWorkflowChangeSchema0Schema,
    change: z.union([
      z.strictObject({
        kind: z.literal("integration"),
        configuration: z.strictObject({
          schemaVersion: bWorkflowsPrepareEnterpriseWorkflowChangeSchema1Schema,
          timezone: bWorkflowsPrepareEnterpriseWorkflowChangeSchema2Schema,
          sourceAccounts:
            bWorkflowsPrepareEnterpriseWorkflowChangeSchema3Schema,
          storeMappings: bWorkflowsPrepareEnterpriseWorkflowChangeSchema6Schema,
          exclusions: bWorkflowsPrepareEnterpriseWorkflowChangeSchema12Schema,
        }),
      }),
      z.strictObject({
        kind: z.literal("configuration"),
        configuration: z.union([
          bWorkflowsPrepareEnterpriseWorkflowChangeSchema14Schema,
          bWorkflowsPrepareEnterpriseWorkflowChangeSchema36Schema,
          bWorkflowsPrepareEnterpriseWorkflowChangeSchema47Schema,
        ]),
      }),
      z.strictObject({
        kind: z.literal("control"),
        state: z.enum(["active", "paused", "revoked"]),
        reason: z.string().min(1).max(2000),
      }),
    ]),
  });

export type WorkflowsPrepareEnterpriseWorkflowChangeBody = z.infer<
  typeof workflowsPrepareEnterpriseWorkflowChangeBodySchema
>;

export const workflowsPrepareEnterpriseWorkflowChangeParamsSchema =
  z.strictObject({
    orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
  });

export type WorkflowsPrepareEnterpriseWorkflowChangeParams = z.infer<
  typeof workflowsPrepareEnterpriseWorkflowChangeParamsSchema
>;

export const workflowsPrepareEnterpriseWorkflowChangeQuerySchema =
  z.strictObject({});

export type WorkflowsPrepareEnterpriseWorkflowChangeQuery = z.infer<
  typeof workflowsPrepareEnterpriseWorkflowChangeQuerySchema
>;

export const workflowsPrepareEnterpriseWorkflowChangeResponseSchema =
  z.strictObject({
    enterpriseKey: z.string(),
    workflowType: z.enum([
      "meituan-daily-ingestion",
      "meituan-review-operations",
      "weekly-business-report",
    ]),
    expectedVersion: rWorkflowsPrepareEnterpriseWorkflowChangeSchema0Schema,
    expectedIntegrationVersion:
      rWorkflowsPrepareEnterpriseWorkflowChangeSchema0Schema,
    expectedControlVersion:
      rWorkflowsPrepareEnterpriseWorkflowChangeSchema0Schema,
    change: z.union([
      z.strictObject({
        kind: z.literal("integration"),
        configuration: z.strictObject({
          schemaVersion: rWorkflowsPrepareEnterpriseWorkflowChangeSchema1Schema,
          timezone: rWorkflowsPrepareEnterpriseWorkflowChangeSchema2Schema,
          sourceAccounts:
            rWorkflowsPrepareEnterpriseWorkflowChangeSchema3Schema,
          storeMappings: rWorkflowsPrepareEnterpriseWorkflowChangeSchema6Schema,
          exclusions: rWorkflowsPrepareEnterpriseWorkflowChangeSchema12Schema,
        }),
      }),
      z.strictObject({
        kind: z.literal("configuration"),
        configuration: z.union([
          rWorkflowsPrepareEnterpriseWorkflowChangeSchema14Schema,
          rWorkflowsPrepareEnterpriseWorkflowChangeSchema37Schema,
          rWorkflowsPrepareEnterpriseWorkflowChangeSchema48Schema,
        ]),
      }),
      z.strictObject({
        kind: z.literal("control"),
        state: z.enum(["active", "paused", "revoked"]),
        reason: z.string().min(1).max(2000),
      }),
    ]),
    previewId: rWorkflowsPrepareEnterpriseWorkflowChangeSchema31Schema,
    confirmationDigest: z.string().regex(new RegExp("^[a-f0-9]{64}$")),
    expiresAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
    impact: z
      .strictObject({
        affectedWorkflows: z.array(
          z.strictObject({
            workflowType: z.string(),
            storeNames: z.array(z.string()),
          }),
        ),
      })
      .optional(),
    wecomDeliveryImpact: z
      .strictObject({
        before: z.union([
          rWorkflowsPrepareEnterpriseWorkflowChangeSchema50Schema,
          z.null(),
        ]),
        after: z.union([
          rWorkflowsPrepareEnterpriseWorkflowChangeSchema50Schema,
          z.null(),
        ]),
        discovery: z.union([
          z.strictObject({
            discoveredAt: z
              .string()
              .regex(
                new RegExp(
                  "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
                ),
              ),
            bots: z
              .array(rWorkflowsPrepareEnterpriseWorkflowChangeSchema55Schema)
              .max(10),
            installationId:
              rWorkflowsPrepareEnterpriseWorkflowChangeSchema31Schema,
            deviceAlias: rWorkflowsPrepareEnterpriseWorkflowChangeSchema5Schema,
          }),
          z.null(),
        ]),
      })
      .optional(),
  });

export type WorkflowsPrepareEnterpriseWorkflowChangeResponse = z.infer<
  typeof workflowsPrepareEnterpriseWorkflowChangeResponseSchema
>;

export const workflowsRecordWorkflowActionBodySchema = z.strictObject({
  lecaiAware: z.literal(true).optional(),
  workflowId: bWorkflowsRecordWorkflowActionSchema0Schema,
  operation: z.union([
    z.strictObject({
      kind: z.literal("intent"),
      installationId: bWorkflowsRecordWorkflowActionSchema0Schema,
      runId: bWorkflowsRecordWorkflowActionSchema0Schema,
      assignmentEpoch: bWorkflowsRecordWorkflowActionSchema1Schema,
      controlVersion: bWorkflowsRecordWorkflowActionSchema1Schema,
      actions: z
        .array(bWorkflowsRecordWorkflowActionSchema2Schema)
        .min(1)
        .max(100),
    }),
    z.strictObject({
      kind: z.literal("record_receipts"),
      installationId: bWorkflowsRecordWorkflowActionSchema0Schema,
      runId: bWorkflowsRecordWorkflowActionSchema0Schema,
      assignmentEpoch: bWorkflowsRecordWorkflowActionSchema1Schema,
      controlVersion: bWorkflowsRecordWorkflowActionSchema1Schema,
      receipts: z
        .array(bWorkflowsRecordWorkflowActionSchema30Schema)
        .min(1)
        .max(100),
    }),
    z.strictObject({
      kind: z.literal("resolve_unknown"),
      installationId: bWorkflowsRecordWorkflowActionSchema0Schema,
      runId: bWorkflowsRecordWorkflowActionSchema0Schema,
      assignmentEpoch: bWorkflowsRecordWorkflowActionSchema1Schema,
      controlVersion: bWorkflowsRecordWorkflowActionSchema1Schema,
      receipt: bWorkflowsRecordWorkflowActionSchema30Schema,
    }),
    z.strictObject({
      kind: z.literal("get"),
      actionIds: z
        .array(bWorkflowsRecordWorkflowActionSchema0Schema)
        .min(1)
        .max(100),
    }),
  ]),
});

export type WorkflowsRecordWorkflowActionBody = z.infer<
  typeof workflowsRecordWorkflowActionBodySchema
>;

export const workflowsRecordWorkflowActionParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type WorkflowsRecordWorkflowActionParams = z.infer<
  typeof workflowsRecordWorkflowActionParamsSchema
>;

export const workflowsRecordWorkflowActionQuerySchema = z.strictObject({});

export type WorkflowsRecordWorkflowActionQuery = z.infer<
  typeof workflowsRecordWorkflowActionQuerySchema
>;

export const workflowsRecordWorkflowActionResponseSchema = z.union([
  z.strictObject({
    actions: z.array(
      z.strictObject({
        actionId: z.string(),
        runId: z.string(),
        state: z.enum(["intent", "confirmed", "failed", "unknown"]),
        identity: z.union([
          z.strictObject({
            storeNames: rWorkflowsRecordWorkflowActionSchema0Schema,
            window: rWorkflowsRecordWorkflowActionSchema2Schema,
            kind: z.literal("attendance"),
            companyRef: z.string().min(1).max(128),
            sourceHash: rWorkflowsRecordWorkflowActionSchema4Schema,
          }),
          z.strictObject({
            storeNames: rWorkflowsRecordWorkflowActionSchema5Schema,
            window: rWorkflowsRecordWorkflowActionSchema2Schema,
            kind: rWorkflowsRecordWorkflowActionSchema6Schema,
            dataset: rWorkflowsRecordWorkflowActionSchema7Schema,
            accountRef: rWorkflowsRecordWorkflowActionSchema8Schema.optional(),
            weekStart: rWorkflowsRecordWorkflowActionSchema9Schema.optional(),
            refreshId: rWorkflowsRecordWorkflowActionSchema10Schema.optional(),
            orderScope: rWorkflowsRecordWorkflowActionSchema12Schema.optional(),
            sourceHash: rWorkflowsRecordWorkflowActionSchema4Schema,
            metadataHash: rWorkflowsRecordWorkflowActionSchema4Schema,
          }),
          z.strictObject({
            storeNames: rWorkflowsRecordWorkflowActionSchema0Schema,
            window: rWorkflowsRecordWorkflowActionSchema2Schema,
            kind: z.literal("download"),
            dataset: z.enum([
              "business",
              "dishes",
              "in_store_orders",
              "takeaway_orders",
            ]),
            manifestHash:
              rWorkflowsRecordWorkflowActionSchema4Schema.optional(),
          }),
          z.strictObject({
            storeNames: rWorkflowsRecordWorkflowActionSchema0Schema,
            window: rWorkflowsRecordWorkflowActionSchema2Schema,
            kind: z.literal("review_sync"),
            source: rWorkflowsRecordWorkflowActionSchema13Schema,
            observedFactsHash: rWorkflowsRecordWorkflowActionSchema4Schema,
          }),
          z.strictObject({
            kind: z.literal("review_publish"),
            storeName: rWorkflowsRecordWorkflowActionSchema1Schema,
            source: rWorkflowsRecordWorkflowActionSchema13Schema,
            feedbackId: rWorkflowsRecordWorkflowActionSchema1Schema,
            purpose: z.literal("customer_reply"),
          }),
          z.strictObject({
            storeNames: rWorkflowsRecordWorkflowActionSchema0Schema,
            window: rWorkflowsRecordWorkflowActionSchema2Schema,
            kind: rWorkflowsRecordWorkflowActionSchema17Schema,
            purpose: rWorkflowsRecordWorkflowActionSchema18Schema,
            recipients: rWorkflowsRecordWorkflowActionSchema19Schema,
            sender: rWorkflowsRecordWorkflowActionSchema21Schema,
            deliveryVersion: rWorkflowsRecordWorkflowActionSchema22Schema,
            reviewIdentities:
              rWorkflowsRecordWorkflowActionSchema23Schema.optional(),
          }),
          z.strictObject({
            storeNames: rWorkflowsRecordWorkflowActionSchema0Schema,
            window: rWorkflowsRecordWorkflowActionSchema2Schema,
            kind: z.literal("wecom"),
            botId: rWorkflowsRecordWorkflowActionSchema25Schema,
            target: z.strictObject({
              chatId: rWorkflowsRecordWorkflowActionSchema25Schema,
              chatType: z.enum(["single", "group"]),
            }),
            part: z.enum(["message", "attachment"]),
            deliveryVersion: rWorkflowsRecordWorkflowActionSchema22Schema,
          }),
        ]),
        dispatch: z.literal("not_applicable").optional(),
        reason: z.literal("WORKFLOW_EMAIL_DISABLED").optional(),
        identityHash: rWorkflowsRecordWorkflowActionSchema4Schema,
        artifactHash: z.union([
          rWorkflowsRecordWorkflowActionSchema4Schema,
          z.null(),
        ]),
        correlationMarker: z.union([z.string(), z.null()]),
        receipt: z.union([
          rWorkflowsRecordWorkflowActionSchema26Schema,
          z.null(),
        ]),
      }),
    ),
  }),
  z.strictObject({
    actions: z.array(
      z.union([
        z.strictObject({
          actionId: z.string(),
          state: z.literal("intent"),
          permitted: z.literal(true),
          identityHash: rWorkflowsRecordWorkflowActionSchema4Schema,
        }),
        z.strictObject({
          actionId: z.string(),
          state: z.enum(["intent", "confirmed", "failed", "unknown"]),
          permitted: z.literal(false),
          identityHash: rWorkflowsRecordWorkflowActionSchema4Schema,
          conflictActionIds: z.array(z.string()),
          claimedItems: z.number().int().min(0).max(9007199254740991),
          requestedItems: z.number().int().max(9007199254740991).gt(0),
          receipt: z.union([
            rWorkflowsRecordWorkflowActionSchema26Schema,
            z.null(),
          ]),
        }),
      ]),
    ),
  }),
  z.strictObject({
    recorded: z.number().int().min(-9007199254740991).max(9007199254740991),
    receipts: z.array(rWorkflowsRecordWorkflowActionSchema26Schema),
  }),
]);

export type WorkflowsRecordWorkflowActionResponse = z.infer<
  typeof workflowsRecordWorkflowActionResponseSchema
>;

export const workflowsSaveEnterpriseWorkflowBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  workflowType: z.enum([
    "meituan-daily-ingestion",
    "meituan-review-operations",
    "weekly-business-report",
  ]),
  lecaiAware: z.literal(true).optional(),
  expectedVersion: bWorkflowsSaveEnterpriseWorkflowSchema0Schema,
  expectedIntegrationVersion: bWorkflowsSaveEnterpriseWorkflowSchema0Schema,
  expectedControlVersion: bWorkflowsSaveEnterpriseWorkflowSchema0Schema,
  previewId: z.string().min(1).max(64).regex(new RegExp("^[A-Za-z0-9_-]+$")),
  confirmationDigest: z.string().regex(new RegExp("^[a-f0-9]{64}$")),
});

export type WorkflowsSaveEnterpriseWorkflowBody = z.infer<
  typeof workflowsSaveEnterpriseWorkflowBodySchema
>;

export const workflowsSaveEnterpriseWorkflowParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type WorkflowsSaveEnterpriseWorkflowParams = z.infer<
  typeof workflowsSaveEnterpriseWorkflowParamsSchema
>;

export const workflowsSaveEnterpriseWorkflowQuerySchema = z.strictObject({});

export type WorkflowsSaveEnterpriseWorkflowQuery = z.infer<
  typeof workflowsSaveEnterpriseWorkflowQuerySchema
>;

export const workflowsSaveEnterpriseWorkflowResponseSchema = z.strictObject({
  capability: z.strictObject({
    id: z.string(),
    version: z.string(),
    configurationSchemaVersion: z
      .number()
      .int()
      .min(-9007199254740991)
      .max(9007199254740991),
    minimumLauncherVersion: z.string(),
    workflowMail: z.literal(false).optional(),
    lecai: z.boolean().optional(),
    serverWecom: z.boolean().optional(),
  }),
  workflowId: rWorkflowsSaveEnterpriseWorkflowSchema0Schema,
  enterpriseKey: z.string(),
  workflowType: z.enum([
    "meituan-daily-ingestion",
    "meituan-review-operations",
    "weekly-business-report",
  ]),
  version: rWorkflowsSaveEnterpriseWorkflowSchema1Schema,
  controlVersion: rWorkflowsSaveEnterpriseWorkflowSchema1Schema,
  controlState: z.enum(["active", "paused", "revoked"]),
  assignmentEpoch: rWorkflowsSaveEnterpriseWorkflowSchema1Schema,
  assignedInstallationId: z.union([z.string(), z.null()]),
  lease: z.strictObject({
    runId: z.union([z.string(), z.null()]),
    expiresAt: z.union([
      rWorkflowsSaveEnterpriseWorkflowSchema2Schema,
      z.null(),
    ]),
  }),
  configuration: z.union([
    z.union([
      rWorkflowsSaveEnterpriseWorkflowSchema3Schema,
      rWorkflowsSaveEnterpriseWorkflowSchema27Schema,
      rWorkflowsSaveEnterpriseWorkflowSchema42Schema,
    ]),
    z.null(),
  ]),
  integration: z.strictObject({
    orgId: z.string(),
    enterpriseKey: z.string(),
    version: rWorkflowsSaveEnterpriseWorkflowSchema1Schema,
    schemaVersion: z
      .number()
      .int()
      .min(-9007199254740991)
      .max(9007199254740991),
    configuration: z.strictObject({
      schemaVersion: rWorkflowsSaveEnterpriseWorkflowSchema48Schema,
      timezone: rWorkflowsSaveEnterpriseWorkflowSchema49Schema,
      sourceAccounts: rWorkflowsSaveEnterpriseWorkflowSchema50Schema,
      storeMappings: rWorkflowsSaveEnterpriseWorkflowSchema52Schema,
      exclusions: rWorkflowsSaveEnterpriseWorkflowSchema54Schema,
    }),
    orderScopeRequired: z.boolean(),
    updatedBy: z.string(),
    createdAt: rWorkflowsSaveEnterpriseWorkflowSchema2Schema,
    updatedAt: rWorkflowsSaveEnterpriseWorkflowSchema2Schema,
  }),
  lecaiDiscovery: z
    .union([
      z.strictObject({
        companyName: rWorkflowsSaveEnterpriseWorkflowSchema11Schema,
        operatorName: z.string().min(1).max(128).optional(),
        discoveredAt: z
          .string()
          .regex(
            new RegExp(
              "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
            ),
          ),
        stores: z
          .array(rWorkflowsSaveEnterpriseWorkflowSchema56Schema)
          .min(1)
          .max(1000),
        companyRef: rWorkflowsSaveEnterpriseWorkflowSchema8Schema,
        installationId: z.string().min(1).max(64),
        deviceAlias: z.string(),
      }),
      z.null(),
    ])
    .optional(),
  serverWecomDiscovery: z
    .union([rWorkflowsSaveEnterpriseWorkflowSchema57Schema, z.null()])
    .optional(),
  wecomDiscovery: z
    .union([rWorkflowsSaveEnterpriseWorkflowSchema57Schema, z.null()])
    .optional(),
});

export type WorkflowsSaveEnterpriseWorkflowResponse = z.infer<
  typeof workflowsSaveEnterpriseWorkflowResponseSchema
>;

export const workflowsWecomNotificationsBodySchema = z.union([
  z.strictObject({
    operation: z.literal("get"),
    enterpriseKey: bWorkflowsWecomNotificationsSchema0Schema,
    kind: z.enum(["ledger", "daily", "review"]),
  }),
  z.strictObject({
    operation: z.literal("save"),
    enterpriseKey: bWorkflowsWecomNotificationsSchema0Schema,
    kind: z.literal("ledger"),
    expectedVersion: z.number().int().min(0).max(4294967295),
    configuration: z.strictObject({
      enabled: bWorkflowsWecomNotificationsSchema1Schema,
      rules: bWorkflowsWecomNotificationsSchema2Schema,
    }),
  }),
]);

export type WorkflowsWecomNotificationsBody = z.infer<
  typeof workflowsWecomNotificationsBodySchema
>;

export const workflowsWecomNotificationsParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type WorkflowsWecomNotificationsParams = z.infer<
  typeof workflowsWecomNotificationsParamsSchema
>;

export const workflowsWecomNotificationsQuerySchema = z.strictObject({});

export type WorkflowsWecomNotificationsQuery = z.infer<
  typeof workflowsWecomNotificationsQuerySchema
>;

export const workflowsWecomNotificationsResponseSchema = z.strictObject({
  version: z.number().int().min(0).max(4294967295),
  configuration: z.strictObject({
    enabled: rWorkflowsWecomNotificationsSchema0Schema,
    rules: rWorkflowsWecomNotificationsSchema1Schema,
  }),
  storeNames: z.array(z.string()),
  discovery: z.strictObject({
    discoveredAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
    bots: z.array(rWorkflowsWecomNotificationsSchema8Schema).max(10),
    installationId: rWorkflowsWecomNotificationsSchema4Schema,
    deviceAlias: rWorkflowsWecomNotificationsSchema3Schema,
  }),
  receipts: z.array(
    z.strictObject({
      id: z.string(),
      createdAt: z
        .string()
        .regex(
          new RegExp(
            "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
          ),
        ),
      state: z.string(),
      reason: z.union([z.string(), z.null()]),
      botId: z.string(),
      chatId: z.string(),
      label: z.string(),
      part: z.string(),
      attempt: z.number().int().min(-9007199254740991).max(9007199254740991),
    }),
  ),
});

export type WorkflowsWecomNotificationsResponse = z.infer<
  typeof workflowsWecomNotificationsResponseSchema
>;

export const workflowsWecomRobotsBodySchema = z.strictObject({
  enterpriseKey: z.string().min(1).max(128),
  operation: z.union([
    z.strictObject({
      kind: z.literal("list"),
    }),
    z.strictObject({
      kind: z.literal("connect"),
      botId: z.string().regex(new RegExp("^[A-Za-z0-9._:@-]{1,128}$")),
      secret: bWorkflowsWecomRobotsSchema0Schema,
      displayName: bWorkflowsWecomRobotsSchema1Schema,
    }),
    z.strictObject({
      kind: z.literal("rotate"),
      id: bWorkflowsWecomRobotsSchema2Schema,
      version: bWorkflowsWecomRobotsSchema3Schema,
      secret: bWorkflowsWecomRobotsSchema0Schema,
    }),
    z.strictObject({
      kind: z.literal("disable"),
      id: bWorkflowsWecomRobotsSchema2Schema,
      version: bWorkflowsWecomRobotsSchema3Schema,
    }),
    z.strictObject({
      kind: z.literal("enable"),
      id: bWorkflowsWecomRobotsSchema2Schema,
      version: bWorkflowsWecomRobotsSchema3Schema,
    }),
    z.strictObject({
      kind: z.literal("remove"),
      id: bWorkflowsWecomRobotsSchema2Schema,
      version: bWorkflowsWecomRobotsSchema3Schema,
    }),
    z.strictObject({
      kind: z.literal("pair"),
      id: bWorkflowsWecomRobotsSchema2Schema,
      version: bWorkflowsWecomRobotsSchema3Schema,
      chatType: z.enum(["group", "single"]),
      displayName: bWorkflowsWecomRobotsSchema1Schema,
      storeNames: z
        .array(bWorkflowsWecomRobotsSchema1Schema)
        .min(1)
        .max(2000)
        .optional(),
    }),
    z.strictObject({
      kind: z.literal("confirm"),
      id: bWorkflowsWecomRobotsSchema2Schema,
      version: bWorkflowsWecomRobotsSchema3Schema,
      targetId: bWorkflowsWecomRobotsSchema2Schema,
      proof: z.string().regex(new RegExp("^[0-9]{6}$")),
    }),
    z.strictObject({
      kind: z.literal("revoke"),
      id: bWorkflowsWecomRobotsSchema2Schema,
      version: bWorkflowsWecomRobotsSchema3Schema,
      targetId: bWorkflowsWecomRobotsSchema2Schema,
    }),
    z.strictObject({
      kind: z.literal("test"),
      id: bWorkflowsWecomRobotsSchema2Schema,
      version: bWorkflowsWecomRobotsSchema3Schema,
      targetId: bWorkflowsWecomRobotsSchema2Schema,
    }),
  ]),
});

export type WorkflowsWecomRobotsBody = z.infer<
  typeof workflowsWecomRobotsBodySchema
>;

export const workflowsWecomRobotsParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type WorkflowsWecomRobotsParams = z.infer<
  typeof workflowsWecomRobotsParamsSchema
>;

export const workflowsWecomRobotsQuerySchema = z.strictObject({});

export type WorkflowsWecomRobotsQuery = z.infer<
  typeof workflowsWecomRobotsQuerySchema
>;

export const workflowsWecomRobotsResponseSchema = z.strictObject({
  robots: z.array(
    z.strictObject({
      id: rWorkflowsWecomRobotsSchema0Schema,
      version: z.number().int().min(0).max(4294967295),
      displayName: rWorkflowsWecomRobotsSchema1Schema,
      state: z.enum(["connecting", "online", "offline", "disabled", "error"]),
      reason: rWorkflowsWecomRobotsSchema2Schema.optional(),
      checkedAt: rWorkflowsWecomRobotsSchema3Schema.optional(),
      targets: z.array(
        z.strictObject({
          id: rWorkflowsWecomRobotsSchema0Schema,
          displayName: rWorkflowsWecomRobotsSchema1Schema,
          chatType: z.enum(["group", "single"]),
          storeNames: z
            .array(rWorkflowsWecomRobotsSchema1Schema)
            .min(1)
            .max(2000)
            .optional(),
          state: z.enum(["pending", "bound", "revoked"]),
          textVerified: z.boolean(),
          fileVerified: z.boolean(),
          checkedAt: rWorkflowsWecomRobotsSchema3Schema.optional(),
          reason: rWorkflowsWecomRobotsSchema2Schema.optional(),
        }),
      ),
    }),
  ),
  code: z.string().min(1).max(64).optional(),
  expiresAt: rWorkflowsWecomRobotsSchema3Schema.optional(),
});

export type WorkflowsWecomRobotsResponse = z.infer<
  typeof workflowsWecomRobotsResponseSchema
>;

export const workforceCommandBodySchema = z.union([
  z.strictObject({
    enterpriseKey: bWorkforceCommandSchema0Schema,
    employeeUid: bWorkforceCommandSchema1Schema,
    expectedVersion: bWorkforceCommandSchema2Schema,
    action: z.literal("bind_account"),
    userAccountId: z.union([bWorkforceCommandSchema3Schema, z.null()]),
  }),
  z.strictObject({
    enterpriseKey: bWorkforceCommandSchema0Schema,
    employeeUid: bWorkforceCommandSchema1Schema,
    expectedVersion: bWorkforceCommandSchema2Schema,
    action: z.literal("pair_wecom"),
  }),
  z.strictObject({
    enterpriseKey: bWorkforceCommandSchema0Schema,
    employeeUid: bWorkforceCommandSchema1Schema,
    expectedVersion: bWorkforceCommandSchema2Schema,
    action: z.literal("unbind_wecom"),
  }),
  z.strictObject({
    enterpriseKey: bWorkforceCommandSchema0Schema,
    action: z.literal("set_access"),
    userAccountId: bWorkforceCommandSchema3Schema,
    storeIds: z.array(bWorkforceCommandSchema1Schema).max(2000),
    expectedVersion: z.string().regex(new RegExp("^\\d{1,20}$")),
  }),
  z.strictObject({
    enterpriseKey: bWorkforceCommandSchema0Schema,
    action: z.literal("set_robot"),
    robotId: z.union([z.string().min(1).max(64), z.null()]),
    expectedVersion: bWorkforceCommandSchema2Schema,
  }),
  z.strictObject({
    enterpriseKey: bWorkforceCommandSchema0Schema,
    storeId: bWorkforceCommandSchema1Schema,
    day: bWorkforceCommandSchema4Schema,
    action: z.literal("save_draft"),
    shifts: bWorkforceCommandSchema5Schema,
    expectedVersion: bWorkforceCommandSchema2Schema,
  }),
  z.strictObject({
    enterpriseKey: bWorkforceCommandSchema0Schema,
    storeId: bWorkforceCommandSchema1Schema,
    day: bWorkforceCommandSchema4Schema,
    action: z.literal("publish"),
    expectedVersion: bWorkforceCommandSchema2Schema,
    windowVersion: z.union([bWorkforceCommandSchema0Schema, z.null()]),
  }),
  z.strictObject({
    enterpriseKey: bWorkforceCommandSchema0Schema,
    storeId: bWorkforceCommandSchema1Schema,
    action: z.literal("save_template"),
    name: z.string().min(1).max(80).regex(new RegExp("\\S")),
    shifts: bWorkforceCommandSchema5Schema,
  }),
  z.strictObject({
    enterpriseKey: bWorkforceCommandSchema0Schema,
    action: z.literal("punch"),
    requestId: z.string().regex(new RegExp("^[A-Za-z0-9_.:-]{1,128}$")),
  }),
  z.strictObject({
    enterpriseKey: bWorkforceCommandSchema0Schema,
    action: z.literal("request_correction"),
    day: bWorkforceCommandSchema4Schema,
    minute: bWorkforceCommandSchema8Schema,
    edge: bWorkforceCommandSchema9Schema,
    proposedAt: z
      .string()
      .regex(
        new RegExp(
          "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z))$",
        ),
      ),
    reason: bWorkforceCommandSchema10Schema,
    expectedVersion: bWorkforceCommandSchema2Schema,
    forEmployee: z
      .strictObject({
        employeeUid: bWorkforceCommandSchema1Schema,
        storeId: bWorkforceCommandSchema1Schema,
      })
      .optional(),
  }),
  z.strictObject({
    enterpriseKey: bWorkforceCommandSchema0Schema,
    storeId: bWorkforceCommandSchema1Schema,
    action: z.literal("decide_correction"),
    id: bWorkforceCommandSchema1Schema,
    decision: z.enum(["approved", "rejected"]),
    comment: bWorkforceCommandSchema10Schema.optional(),
    evidenceVersion: bWorkforceCommandSchema0Schema,
  }),
  z.strictObject({
    enterpriseKey: bWorkforceCommandSchema0Schema,
    storeId: bWorkforceCommandSchema1Schema,
    day: bWorkforceCommandSchema4Schema,
    action: z.literal("review_punch"),
    punchId: bWorkforceCommandSchema1Schema,
    reason: bWorkforceCommandSchema10Schema,
    expectedVersion: bWorkforceCommandSchema2Schema,
    review: z.union([
      z.strictObject({
        kind: z.literal("acknowledge"),
      }),
      z.strictObject({
        kind: z.literal("exclude"),
      }),
      z.strictObject({
        kind: z.literal("reset"),
      }),
      z.strictObject({
        kind: z.literal("assign"),
        minute: bWorkforceCommandSchema8Schema,
        edge: bWorkforceCommandSchema9Schema,
      }),
    ]),
  }),
]);

export type WorkforceCommandBody = z.infer<typeof workforceCommandBodySchema>;

export const workforceCommandParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type WorkforceCommandParams = z.infer<
  typeof workforceCommandParamsSchema
>;

export const workforceCommandQuerySchema = z.strictObject({});

export type WorkforceCommandQuery = z.infer<typeof workforceCommandQuerySchema>;

export const workforceCommandResponseSchema = z.strictObject({
  ok: z.literal(true),
  version: z.string().optional(),
  id: z
    .string()
    .regex(
      new RegExp(
        "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
      ),
    )
    .optional(),
  code: z.string().optional(),
  expiresAt: rWorkforceCommandSchema0Schema.optional(),
  punch: z
    .strictObject({
      at: rWorkforceCommandSchema0Schema,
      businessDate: z.union([
        z
          .string()
          .regex(
            new RegExp(
              "^(?=[1-9])(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$",
            ),
          ),
        z.null(),
      ]),
      storeName: z.string(),
      status: z.enum(["recorded", "outside", "unplanned", "rest"]),
    })
    .optional(),
});

export type WorkforceCommandResponse = z.infer<
  typeof workforceCommandResponseSchema
>;

export const workforceContextBodySchema = z.strictObject({});

export type WorkforceContextBody = z.infer<typeof workforceContextBodySchema>;

export const workforceContextParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type WorkforceContextParams = z.infer<
  typeof workforceContextParamsSchema
>;

export const workforceContextQuerySchema = z.strictObject({});

export type WorkforceContextQuery = z.infer<typeof workforceContextQuerySchema>;

export const workforceContextResponseSchema = z.strictObject({
  today: rWorkforceContextSchema0Schema,
  enterprises: z.array(
    z.strictObject({
      enterpriseKey: z.string().min(1).max(128),
      enterpriseName: z.string(),
      stores: z.array(
        z.strictObject({
          storeId: rWorkforceContextSchema1Schema,
          name: z.string(),
          businessDate: rWorkforceContextSchema0Schema,
        }),
      ),
      self: z.union([
        z.strictObject({
          employeeUid: rWorkforceContextSchema1Schema,
          name: z.string(),
          storeId: z.union([rWorkforceContextSchema1Schema, z.null()]),
          storeName: z.union([z.string(), z.null()]),
          businessDate: rWorkforceContextSchema0Schema,
        }),
        z.null(),
      ]),
    }),
  ),
});

export type WorkforceContextResponse = z.infer<
  typeof workforceContextResponseSchema
>;

export const workforceQueryBodySchema = z.union([
  z.strictObject({
    action: z.literal("labor_efficiency"),
    enterpriseKey: z.string().min(1).max(128),
    storeIds: z.array(bWorkforceQuerySchema0Schema).min(1).max(93),
    startDate: bWorkforceQuerySchema1Schema,
    endDate: bWorkforceQuerySchema1Schema,
    grain: z.enum(["day", "half_hour", "hour", "meal"]),
    byDepartment: z.boolean(),
    departmentIds: z
      .array(bWorkforceQuerySchema0Schema)
      .min(1)
      .max(100)
      .optional(),
    cursor: z
      .string()
      .max(80)
      .regex(new RegExp("^\\d{1,8}\\.[a-f0-9]{64}$"))
      .optional(),
  }),
  z.strictObject({
    enterpriseKey: bWorkforceQuerySchema2Schema,
    employeeUid: bWorkforceQuerySchema3Schema,
    action: z.literal("identity"),
  }),
  z.strictObject({
    enterpriseKey: bWorkforceQuerySchema2Schema,
    action: z.literal("access"),
    userAccountId: z.string().min(1).max(32),
  }),
  z.strictObject({
    enterpriseKey: bWorkforceQuerySchema2Schema,
    action: z.literal("robot"),
  }),
  z.strictObject({
    enterpriseKey: bWorkforceQuerySchema2Schema,
    storeId: bWorkforceQuerySchema3Schema,
    day: bWorkforceQuerySchema4Schema,
    action: z.literal("schedule"),
    revision: z.number().int().min(0).max(2147483647).optional(),
  }),
  z.strictObject({
    enterpriseKey: bWorkforceQuerySchema2Schema,
    storeId: bWorkforceQuerySchema3Schema,
    day: bWorkforceQuerySchema4Schema,
    action: z.literal("attendance"),
  }),
  z.strictObject({
    enterpriseKey: bWorkforceQuerySchema2Schema,
    storeId: bWorkforceQuerySchema3Schema,
    action: z.literal("month"),
    month: bWorkforceQuerySchema5Schema,
  }),
  z.strictObject({
    enterpriseKey: bWorkforceQuerySchema2Schema,
    storeId: bWorkforceQuerySchema3Schema,
    action: z.literal("approvals"),
    month: bWorkforceQuerySchema5Schema,
    view: z.enum(["pending", "processed", "submitted", "all"]),
  }),
  z.strictObject({
    enterpriseKey: bWorkforceQuerySchema2Schema,
    action: z.literal("mine"),
    day: bWorkforceQuerySchema4Schema,
  }),
]);

export type WorkforceQueryBody = z.infer<typeof workforceQueryBodySchema>;

export const workforceQueryParamsSchema = z.strictObject({
  orgId: z.string().regex(new RegExp("^[A-Za-z0-9_-]{1,64}$")),
});

export type WorkforceQueryParams = z.infer<typeof workforceQueryParamsSchema>;

export const workforceQueryQuerySchema = z.strictObject({});

export type WorkforceQueryQuery = z.infer<typeof workforceQueryQuerySchema>;

export const workforceQueryResponseSchema = z.union([
  z.strictObject({
    action: z.literal("labor_efficiency"),
    rows: z.array(rWorkforceQuerySchema0Schema).max(500),
    totals: z.strictObject({
      sales: rWorkforceQuerySchema1Schema,
      orders: rWorkforceQuerySchema2Schema,
      people: rWorkforceQuerySchema4Schema,
      seconds: rWorkforceQuerySchema5Schema,
      unknownPeople: rWorkforceQuerySchema3Schema,
      salesPerHour: rWorkforceQuerySchema1Schema,
      ordersPerHour: rWorkforceQuerySchema1Schema,
      salesPerPerson: rWorkforceQuerySchema1Schema,
      ordersPerPerson: rWorkforceQuerySchema1Schema,
      coverage: rWorkforceQuerySchema6Schema,
      storeDays: rWorkforceQuerySchema3Schema,
      availableStoreDays: rWorkforceQuerySchema3Schema,
    }),
    warnings: z.array(z.string()),
    nextCursor: z.union([z.string(), z.null()]),
  }),
  z.strictObject({
    action: z.literal("access"),
    storeIds: z.array(rWorkforceQuerySchema8Schema),
    version: z.string(),
    stores: z.array(
      z.strictObject({
        storeId: rWorkforceQuerySchema8Schema,
        name: z.string(),
      }),
    ),
  }),
  z.strictObject({
    action: z.literal("robot"),
    robotId: z.union([z.string(), z.null()]),
    version: rWorkforceQuerySchema9Schema,
  }),
  z.strictObject({
    action: z.literal("identity"),
    version: rWorkforceQuerySchema9Schema,
    userAccountId: z.union([rWorkforceQuerySchema10Schema, z.null()]),
    accounts: z.array(
      z.strictObject({
        userAccountId: rWorkforceQuerySchema10Schema,
        displayName: z.string(),
      }),
    ),
    wecom: z.enum(["unbound", "pending", "bound"]),
    robotConfigured: z.boolean(),
    expiresAt: z.union([rWorkforceQuerySchema11Schema, z.null()]),
  }),
  z.strictObject({
    action: z.literal("schedule"),
    day: rWorkforceQuerySchema12Schema,
    version: rWorkforceQuerySchema9Schema,
    window: rWorkforceQuerySchema13Schema,
    employees: z.array(
      z.strictObject({
        employeeUid: rWorkforceQuerySchema8Schema,
        name: rWorkforceQuerySchema15Schema,
        departmentId: rWorkforceQuerySchema8Schema,
        departmentName: rWorkforceQuerySchema16Schema,
      }),
    ),
    draft: z.union([rWorkforceQuerySchema17Schema, z.null()]),
    published: z.union([rWorkforceQuerySchema17Schema, z.null()]),
    publishedWindow: z.union([rWorkforceQuerySchema13Schema, z.null()]),
    templates: z.array(
      z.strictObject({
        id: rWorkforceQuerySchema8Schema,
        name: z.string(),
        shifts: rWorkforceQuerySchema17Schema,
      }),
    ),
    revisions: z.array(
      z.strictObject({
        version: rWorkforceQuerySchema9Schema,
        publishedAt: rWorkforceQuerySchema11Schema,
        publishedBy: z.string(),
      }),
    ),
  }),
  z.strictObject({
    action: z.literal("attendance"),
    day: rWorkforceQuerySchema12Schema,
    version: rWorkforceQuerySchema9Schema,
    window: rWorkforceQuerySchema13Schema,
    corrections: rWorkforceQuerySchema22Schema,
    entries: z.array(rWorkforceQuerySchema29Schema),
  }),
  z.strictObject({
    action: z.literal("mine"),
    day: rWorkforceQuerySchema12Schema,
    version: rWorkforceQuerySchema9Schema,
    window: rWorkforceQuerySchema13Schema,
    corrections: rWorkforceQuerySchema22Schema,
    entry: z.union([rWorkforceQuerySchema29Schema, z.null()]),
    storeName: z.union([z.string(), z.null()]),
  }),
  z.strictObject({
    action: z.literal("month"),
    month: rWorkforceQuerySchema34Schema,
    employees: z.array(
      z.strictObject({
        employeeUid: rWorkforceQuerySchema8Schema,
        name: rWorkforceQuerySchema15Schema,
        departmentId: rWorkforceQuerySchema8Schema,
        departmentName: rWorkforceQuerySchema16Schema,
        days: z.array(
          z.strictObject({
            day: rWorkforceQuerySchema12Schema,
            plannedMinutes: rWorkforceQuerySchema30Schema,
            verifiedMinutes: rWorkforceQuerySchema31Schema,
            issues: rWorkforceQuerySchema32Schema,
            unresolved: rWorkforceQuerySchema33Schema,
            rest: z.boolean(),
          }),
        ),
        plannedMinutes: z.number(),
        verifiedMinutes: z.union([z.number(), z.null()]),
        unresolvedDays: z
          .number()
          .int()
          .min(-9007199254740991)
          .max(9007199254740991),
      }),
    ),
  }),
  z.strictObject({
    action: z.literal("approvals"),
    month: rWorkforceQuerySchema34Schema,
    corrections: z.array(rWorkforceQuerySchema23Schema),
  }),
]);

export type WorkforceQueryResponse = z.infer<
  typeof workforceQueryResponseSchema
>;

// route id → 调用方需要的静态元数据；运行时校验以各自的 zod schema 为准

export const webApiRoutes = {
  "accountManagement.create": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/accounts",
    auth: "session-write",
    errors: [
      "ACCOUNT_EMAIL_ALREADY_EXISTS",
      "ACCOUNT_EMAIL_UNAVAILABLE",
      "ACCOUNT_INVITATIONS_DISABLED",
      "AUTHORIZATION_VERSION_CONFLICT",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "为本组织创建账号并发送首次设密邮件",
  },
  "accountManagement.list": {
    method: "GET",
    path: "/api/web/v1/orgs/:orgId/accounts",
    auth: "session",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "查看本组织的账号及首次设密和发信状态",
  },
  "accountManagement.resend": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/accounts/:userAccountId/resend",
    auth: "session-write",
    errors: [
      "ACCOUNT_INVITATIONS_DISABLED",
      "ACCOUNT_INVITATION_NOT_ELIGIBLE",
      "ACCOUNT_INVITATION_RATE_LIMITED",
      "AUTHORIZATION_VERSION_CONFLICT",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "向尚未设置密码的受邀账号重新发送首次设密邮件",
  },
  "deviceVerification.read": {
    method: "GET",
    path: "/api/web/v1/device-verification/session",
    auth: "anonymous",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "DEVICE_VERIFICATION_EXPIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "读取待授权设备并签发浏览器校验 Cookie 与 CSRF 令牌",
  },
  "deviceVerification.signIn": {
    method: "POST",
    path: "/api/web/v1/device-verification/sign-in",
    auth: "anonymous-write",
    errors: [
      "ACCOUNT_NOT_ACTIVATED",
      "BROWSER_INVALID_CREDENTIALS",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "DEVICE_VERIFICATION_EXPIRED",
      "DEVICE_VERIFICATION_SESSION_CHANGED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "验证账户密码并完成待处理的设备授权",
  },
  "directory.checkDepartmentName": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/directory/check_department_name",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "DIRECTORY_ACCESS_DENIED",
      "DIRECTORY_CONFLICT",
      "DIRECTORY_IN_USE",
      "DIRECTORY_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "按数据库规则检查部门名称是否重复",
  },
  "directory.createEmployee": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/directory/create_employee",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "DIRECTORY_ACCESS_DENIED",
      "DIRECTORY_CONFLICT",
      "DIRECTORY_IN_USE",
      "DIRECTORY_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "创建员工档案",
  },
  "directory.getEmployee": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/directory/get_employee",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "DIRECTORY_ACCESS_DENIED",
      "DIRECTORY_CONFLICT",
      "DIRECTORY_IN_USE",
      "DIRECTORY_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "读取授权范围内的单个员工档案",
  },
  "directory.listDirectory": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/directory/list_directory",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "DIRECTORY_ACCESS_DENIED",
      "DIRECTORY_CONFLICT",
      "DIRECTORY_IN_USE",
      "DIRECTORY_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "读取企业门店和部门目录",
  },
  "directory.listEmployees": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/directory/list_employees",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "DIRECTORY_ACCESS_DENIED",
      "DIRECTORY_CONFLICT",
      "DIRECTORY_IN_USE",
      "DIRECTORY_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "读取授权范围内的员工档案",
  },
  "directory.listIdentityIssues": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/directory/list_identity_issues",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "DIRECTORY_ACCESS_DENIED",
      "DIRECTORY_CONFLICT",
      "DIRECTORY_IN_USE",
      "DIRECTORY_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "核对员工的外部身份和归属",
  },
  "directory.manageDepartment": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/directory/manage_department",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "DIRECTORY_ACCESS_DENIED",
      "DIRECTORY_CONFLICT",
      "DIRECTORY_DUPLICATE_NAME",
      "DIRECTORY_IN_USE",
      "DIRECTORY_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "维护部门目录",
  },
  "directory.manageStore": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/directory/manage_store",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "DIRECTORY_ACCESS_DENIED",
      "DIRECTORY_CONFLICT",
      "DIRECTORY_IN_USE",
      "DIRECTORY_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "维护正式门店目录",
  },
  "directory.resolveIdentity": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/directory/resolve_identity",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "DIRECTORY_ACCESS_DENIED",
      "DIRECTORY_CONFLICT",
      "DIRECTORY_IN_USE",
      "DIRECTORY_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "确认或纠正第三方员工关联",
  },
  "directory.updateEmployee": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/directory/update_employee",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "DIRECTORY_ACCESS_DENIED",
      "DIRECTORY_CONFLICT",
      "DIRECTORY_IN_USE",
      "DIRECTORY_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "维护员工档案与归属",
  },
  "inspections.context": {
    method: "GET",
    path: "/api/web/v1/inspections/context",
    auth: "session",
    errors: [
      "BROWSER_SIGN_IN_REQUIRED",
      "INSPECTION_INVALID",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "分页寻找本人的巡检企业和门店，也可检查确切范围的填写资格",
  },
  "inspections.day": {
    method: "GET",
    path: "/api/web/v1/inspections/day",
    auth: "session",
    errors: [
      "BROWSER_SIGN_IN_REQUIRED",
      "INSPECTION_INVALID",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "分页读取指定门店日期的巡检模板入口与有效卷",
  },
  "inspections.patches": {
    method: "POST",
    path: "/api/web/v1/inspections/patches",
    auth: "session-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INSPECTION_INVALID",
      "INSPECTION_LIMIT_EXCEEDED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "提交最多十份巡检卷的组件变更并按提交顺序返回逐卷回执",
  },
  "inspections.photos.read": {
    method: "GET",
    path: "/api/web/v1/inspections/photos/:photoId",
    auth: "session",
    errors: [
      "BROWSER_SIGN_IN_REQUIRED",
      "INSPECTION_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "实时鉴权后用同源二进制流返回巡检原图",
  },
  "inspections.photos.upload": {
    method: "POST",
    path: "/api/web/v1/inspections/photos",
    auth: "session-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INSPECTION_CONFLICT",
      "INSPECTION_FORBIDDEN",
      "INSPECTION_IDEMPOTENCY_CONFLICT",
      "INSPECTION_INVALID",
      "INSPECTION_LIMIT_EXCEEDED",
      "INSPECTION_MEDIA_UNSUPPORTED",
      "INSPECTION_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "向指定企业、门店与巡检日暂存一份原始 JPEG 或 PNG 照片",
    maxFileBytes: 10485760,
  },
  "inspections.sheets.create": {
    method: "POST",
    path: "/api/web/v1/inspections/sheets",
    auth: "session-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INSPECTION_CONFLICT",
      "INSPECTION_FORBIDDEN",
      "INSPECTION_IDEMPOTENCY_CONFLICT",
      "INSPECTION_INVALID",
      "INSPECTION_LIMIT_EXCEEDED",
      "INSPECTION_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "用当前启用的模板和指定范围幂等建立巡检卷",
  },
  "inspections.sheets.read": {
    method: "GET",
    path: "/api/web/v1/inspections/sheets/:sheetId",
    auth: "session",
    errors: [
      "BROWSER_SIGN_IN_REQUIRED",
      "INSPECTION_CONFLICT",
      "INSPECTION_INVALID",
      "INSPECTION_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "按题分页读取巡检卷的固定版本、组件答案及必填缺项",
  },
  "inspections.sheets.replace": {
    method: "POST",
    path: "/api/web/v1/inspections/sheets/:sheetId/replace",
    auth: "session-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INSPECTION_CONFLICT",
      "INSPECTION_FORBIDDEN",
      "INSPECTION_IDEMPOTENCY_CONFLICT",
      "INSPECTION_INVALID",
      "INSPECTION_LIMIT_EXCEEDED",
      "INSPECTION_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "确认比较结果后为该卷换版，并返回填写回执",
  },
  "inspections.sheets.replacement": {
    method: "GET",
    path: "/api/web/v1/inspections/sheets/:sheetId/replacement",
    auth: "session",
    errors: [
      "BROWSER_SIGN_IN_REQUIRED",
      "INSPECTION_CONFLICT",
      "INSPECTION_FORBIDDEN",
      "INSPECTION_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "比较当前卷与启用版本，并返回用来确认换版的修订",
  },
  "inspections.sheets.void": {
    method: "POST",
    path: "/api/web/v1/inspections/sheets/:sheetId/void",
    auth: "session-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INSPECTION_CONFLICT",
      "INSPECTION_FORBIDDEN",
      "INSPECTION_IDEMPOTENCY_CONFLICT",
      "INSPECTION_INVALID",
      "INSPECTION_LIMIT_EXCEEDED",
      "INSPECTION_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "用预期修订作废巡检卷并保留审计",
  },
  "inspections.templates.activate": {
    method: "POST",
    path: "/api/web/v1/inspections/templates/:templateId/activate",
    auth: "session-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INSPECTION_CONFLICT",
      "INSPECTION_FORBIDDEN",
      "INSPECTION_INVALID",
      "INSPECTION_LIMIT_EXCEEDED",
      "INSPECTION_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "启用经过预览且通过校验的巡检模板草稿修订",
  },
  "inspections.templates.create": {
    method: "POST",
    path: "/api/web/v1/inspections/templates",
    auth: "session-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INSPECTION_CONFLICT",
      "INSPECTION_FORBIDDEN",
      "INSPECTION_INVALID",
      "INSPECTION_LIMIT_EXCEEDED",
      "INSPECTION_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "用调用方新生成的模板标识创建巡检模板草稿",
  },
  "inspections.templates.createActive": {
    method: "POST",
    path: "/api/web/v1/inspections/templates/active",
    auth: "session-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INSPECTION_CONFLICT",
      "INSPECTION_FORBIDDEN",
      "INSPECTION_INVALID",
      "INSPECTION_LIMIT_EXCEEDED",
      "INSPECTION_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "校验完整定义并在同一事务创建、启用巡检模板",
  },
  "inspections.templates.deactivate": {
    method: "POST",
    path: "/api/web/v1/inspections/templates/:templateId/deactivate",
    auth: "session-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INSPECTION_CONFLICT",
      "INSPECTION_FORBIDDEN",
      "INSPECTION_INVALID",
      "INSPECTION_LIMIT_EXCEEDED",
      "INSPECTION_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "按预期草稿修订停用巡检模板的新建入口",
  },
  "inspections.templates.list": {
    method: "GET",
    path: "/api/web/v1/inspections/templates",
    auth: "session",
    errors: [
      "BROWSER_SIGN_IN_REQUIRED",
      "INSPECTION_INVALID",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "分页列出有维护权限的企业巡检模板",
  },
  "inspections.templates.preview": {
    method: "GET",
    path: "/api/web/v1/inspections/templates/:templateId",
    auth: "session",
    errors: [
      "BROWSER_SIGN_IN_REQUIRED",
      "INSPECTION_CONFLICT",
      "INSPECTION_INVALID",
      "INSPECTION_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "按题分页预览模板草稿、启用情况、校验问题及静态满分",
  },
  "inspections.templates.save": {
    method: "PATCH",
    path: "/api/web/v1/inspections/templates/:templateId",
    auth: "session-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INSPECTION_CONFLICT",
      "INSPECTION_FORBIDDEN",
      "INSPECTION_INVALID",
      "INSPECTION_LIMIT_EXCEEDED",
      "INSPECTION_NOT_FOUND",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "按预期草稿修订完整替换巡检模板定义",
  },
  "ledger.context": {
    method: "GET",
    path: "/api/web/v1/ledger/context",
    auth: "session",
    errors: [
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "LEDGER_PDF_UNAVAILABLE",
      "WEB_API_INVALID_REQUEST",
    ],
    summary:
      "读取台账下载中心所需的本人身份、CSRF 令牌、静态限额及按需加载的可选门店",
  },
  "ledger.coverage": {
    method: "POST",
    path: "/api/web/v1/ledger/coverage",
    auth: "session-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "LEDGER_CURSOR_INVALID",
      "LEDGER_PDF_NOT_ENABLED",
      "LEDGER_PDF_UNAVAILABLE",
      "LEDGER_SCOPE_INVALID",
      "LEDGER_SCOPE_LIMIT_EXCEEDED",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "按日期范围或精确分区选择读取台账 PDF 覆盖、大小与下一页游标",
  },
  "ledger.downloads": {
    method: "POST",
    path: "/api/web/v1/ledger/downloads",
    auth: "session-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "LEDGER_IDEMPOTENCY_CONFLICT",
      "LEDGER_PDF_BUNDLE_LIMIT_EXCEEDED",
      "LEDGER_PDF_NOT_ENABLED",
      "LEDGER_PDF_NOT_READY",
      "LEDGER_PDF_UNAVAILABLE",
      "LEDGER_SCOPE_INVALID",
      "LEDGER_SCOPE_LIMIT_EXCEEDED",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "按精确分区清单幂等提交台账 ZIP 制作任务",
  },
  "ledger.pdf": {
    method: "GET",
    path: "/api/web/v1/ledger/pdf",
    auth: "session",
    errors: [
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "LEDGER_PDF_BUNDLE_STALE",
      "LEDGER_PDF_NOT_ENABLED",
      "LEDGER_PDF_NOT_READY",
      "LEDGER_PDF_UNAVAILABLE",
      "LEDGER_SCOPE_INVALID",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "以同源流式响应预览或下载单个台账 PDF（非 JSON）",
  },
  "ledger.requests.downloadUrl": {
    method: "POST",
    path: "/api/web/v1/ledger/requests/:requestId/download-url",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_VERSION_CONFLICT",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "LEDGER_DOWNLOAD_REBUILD_REQUIRED",
      "LEDGER_PDF_BUNDLE_STALE",
      "LEDGER_PDF_NOT_ENABLED",
      "LEDGER_PDF_NOT_READY",
      "LEDGER_PDF_UNAVAILABLE",
      "LEDGER_REQUEST_INVALID",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "为已完成的本人台账 ZIP 重新签发短时下载链接",
  },
  "ledger.requests.read": {
    method: "GET",
    path: "/api/web/v1/ledger/requests/:requestId",
    auth: "session",
    errors: [
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "LEDGER_CURSOR_INVALID",
      "LEDGER_PDF_NOT_ENABLED",
      "LEDGER_PDF_UNAVAILABLE",
      "LEDGER_REQUEST_INVALID",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "轮询本人台账 ZIP 任务的进度与分区结果",
  },
  "orgSkills.create": {
    method: "POST",
    path: "/api/web/v1/org-skills",
    auth: "session-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORG_SKILL_CONFLICT",
      "ORG_SKILL_FORBIDDEN",
      "ORG_SKILL_INVALID",
      "ORG_SKILL_LIMIT",
      "ORG_SKILL_NOT_FOUND",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "上传组织共享 Skill ZIP",
    maxFileBytes: 50000000,
  },
  "orgSkills.download": {
    method: "GET",
    path: "/api/web/v1/org-skills/:id/download",
    auth: "session",
    errors: [
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORG_SKILL_CONFLICT",
      "ORG_SKILL_FORBIDDEN",
      "ORG_SKILL_INVALID",
      "ORG_SKILL_LIMIT",
      "ORG_SKILL_NOT_FOUND",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "下载当前组织 Skill ZIP",
  },
  "orgSkills.list": {
    method: "GET",
    path: "/api/web/v1/org-skills",
    auth: "session",
    errors: [
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORG_SKILL_CONFLICT",
      "ORG_SKILL_FORBIDDEN",
      "ORG_SKILL_INVALID",
      "ORG_SKILL_LIMIT",
      "ORG_SKILL_NOT_FOUND",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "搜索本组织已发布的 Skill ZIP",
  },
  "orgSkills.remove": {
    method: "DELETE",
    path: "/api/web/v1/org-skills/:id",
    auth: "session-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORG_SKILL_CONFLICT",
      "ORG_SKILL_FORBIDDEN",
      "ORG_SKILL_INVALID",
      "ORG_SKILL_LIMIT",
      "ORG_SKILL_NOT_FOUND",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "撤下本人可维护的组织共享包",
  },
  "orgSkills.replace": {
    method: "POST",
    path: "/api/web/v1/org-skills/:id",
    auth: "session-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORG_SKILL_CONFLICT",
      "ORG_SKILL_FORBIDDEN",
      "ORG_SKILL_INVALID",
      "ORG_SKILL_LIMIT",
      "ORG_SKILL_NOT_FOUND",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "替换本人可维护的组织共享包",
    maxFileBytes: 50000000,
  },
  "passwordSetup.complete": {
    method: "POST",
    path: "/api/web/v1/password-setup/complete",
    auth: "anonymous-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "PASSWORD_SETUP_EXPIRED",
      "PASSWORD_SETUP_MISMATCH",
      "PASSWORD_SETUP_REJECTED",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "在短期设置会话内保存首次密码或重置密码",
  },
  "passwordSetup.exchange": {
    method: "POST",
    path: "/api/web/v1/password-setup/exchange",
    auth: "anonymous-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "PASSWORD_SETUP_EXPIRED",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "兑换一次性设密码链接并签发短期设置会话",
  },
  "passwordSetup.session": {
    method: "GET",
    path: "/api/web/v1/password-setup/session",
    auth: "anonymous",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "PASSWORD_SETUP_EXPIRED",
    ],
    summary: "读取短期设密码会话的账户和 CSRF 令牌",
  },
  "permissions.accounts.list": {
    method: "GET",
    path: "/api/web/v1/orgs/:orgId/permissions/accounts",
    auth: "session",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "列出同企业账号及其授权",
  },
  "permissions.accounts.read": {
    method: "GET",
    path: "/api/web/v1/orgs/:orgId/permissions/accounts/:userAccountId",
    auth: "session",
    errors: [
      "AUTHORIZATION_ACCOUNT_NOT_FOUND",
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "读取单个账号的授权快照",
  },
  "permissions.accounts.update": {
    method: "PATCH",
    path: "/api/web/v1/orgs/:orgId/permissions/accounts/:userAccountId",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ACCOUNT_NOT_FOUND",
      "AUTHORIZATION_ADMIN_REQUIRED",
      "AUTHORIZATION_VERSION_CONFLICT",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "ENTERPRISE_NAME_REQUIRED",
      "INSPECTION_FUTURE_STORES_CONFIRMATION_REQUIRED",
      "INTERNAL_ERROR",
      "INVALID_PERMISSION_CONFIGURATION",
      "STORE_PROFILE_FUTURE_STORES_CONFIRMATION_REQUIRED",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "按期望版本保存账号密级与业务授权",
  },
  "permissions.categories.create": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/permissions/categories",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "AUTHORIZATION_VERSION_CONFLICT",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "INVALID_PERMISSION_CONFIGURATION",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "新建证据类别",
  },
  "permissions.categories.initialize": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/permissions/categories/initialize",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "AUTHORIZATION_VERSION_CONFLICT",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "INVALID_PERMISSION_CONFIGURATION",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "按期望版本初始化固定业务类别",
  },
  "permissions.categories.list": {
    method: "GET",
    path: "/api/web/v1/orgs/:orgId/permissions/categories",
    auth: "session",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "列出业务类别及其必需维度",
  },
  "permissions.categories.update": {
    method: "PATCH",
    path: "/api/web/v1/orgs/:orgId/permissions/categories/:id",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "AUTHORIZATION_VERSION_CONFLICT",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "CATEGORY_NOT_FOUND",
      "INTERNAL_ERROR",
      "INVALID_PERMISSION_CONFIGURATION",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "更新固定类别密级或证据类别配置",
  },
  "permissions.cutover.suspend": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/permissions/cutover/suspend",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "AUTHORIZATION_NOT_ENABLED",
      "AUTHORIZATION_VERSION_CONFLICT",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "INVALID_PERMISSION_CONFIGURATION",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "按期望版本并显式确认后暂停业务授权读取",
  },
  "permissions.dimensions.create": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/permissions/dimensions",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "AUTHORIZATION_VERSION_CONFLICT",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "INVALID_PERMISSION_CONFIGURATION",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "新建业务维度",
  },
  "permissions.dimensions.list": {
    method: "GET",
    path: "/api/web/v1/orgs/:orgId/permissions/dimensions",
    auth: "session",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "列出业务维度及其取值",
  },
  "permissions.dimensions.update": {
    method: "PATCH",
    path: "/api/web/v1/orgs/:orgId/permissions/dimensions/:id",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "AUTHORIZATION_VERSION_CONFLICT",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "INVALID_PERMISSION_CONFIGURATION",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "更新业务维度名称与停用状态",
  },
  "permissions.dimensions.valueCreate": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/permissions/dimensions/:dimensionId/values",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "AUTHORIZATION_VERSION_CONFLICT",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "INVALID_PERMISSION_CONFIGURATION",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "在维度下新建取值",
  },
  "permissions.dimensions.valueUpdate": {
    method: "PATCH",
    path: "/api/web/v1/orgs/:orgId/permissions/dimensions/:dimensionId/values/:id",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "AUTHORIZATION_VERSION_CONFLICT",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "INVALID_PERMISSION_CONFIGURATION",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "更新维度取值的名称与停用状态",
  },
  "permissions.documents.list": {
    method: "GET",
    path: "/api/web/v1/orgs/:orgId/permissions/documents",
    auth: "session",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "分页检索证据文档及其授权属性",
  },
  "permissions.documents.update": {
    method: "PATCH",
    path: "/api/web/v1/orgs/:orgId/permissions/documents/:documentId",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "AUTHORIZATION_VERSION_CONFLICT",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "INVALID_PERMISSION_CONFIGURATION",
      "RESOURCE_NOT_FOUND",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "按期望版本保存证据文档的类别、密级与作用域",
  },
  "permissions.enterprises.declare": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/permissions/enterprises",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "AUTHORIZATION_VERSION_CONFLICT",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "ENTERPRISE_NAME_CONFLICT",
      "INTERNAL_ERROR",
      "INVALID_ENTERPRISE_NAME",
      "INVALID_PERMISSION_CONFIGURATION",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "按期望版本登记业务企业名称",
  },
  "permissions.enterprises.list": {
    method: "GET",
    path: "/api/web/v1/orgs/:orgId/permissions/enterprises",
    auth: "session",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "列出已登记的业务企业",
  },
  "permissions.enterprises.preview": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/permissions/enterprises/preview",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "AUTHORIZATION_VERSION_CONFLICT",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "INVALID_ENTERPRISE_NAME",
      "INVALID_PERMISSION_CONFIGURATION",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "只计算企业名称的规范化标识，不落库",
  },
  "permissions.me.read": {
    method: "GET",
    path: "/api/web/v1/orgs/:orgId/permissions/me",
    auth: "session",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "读取当前账号的权限卡片与可审核企业范围",
  },
  "permissions.stores.list": {
    method: "GET",
    path: "/api/web/v1/orgs/:orgId/permissions/stores",
    auth: "session",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "列出企业门店目录",
  },
  "permissions.stores.upsert": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/permissions/stores",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "AUTHORIZATION_VERSION_CONFLICT",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "ENTERPRISE_NAME_CONFLICT",
      "ENTERPRISE_NAME_REQUIRED",
      "INTERNAL_ERROR",
      "INVALID_PERMISSION_CONFIGURATION",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "按期望版本新增或更新门店",
  },
  "registration.complete": {
    method: "POST",
    path: "/api/web/v1/registration/complete",
    auth: "anonymous-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "REGISTRATION_CODE_EXPIRED",
      "REGISTRATION_EMAIL_IN_USE",
      "REGISTRATION_PASSWORD_REJECTED",
      "REGISTRATION_UNAVAILABLE",
      "REGISTRATION_VERIFICATION_REQUIRED",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "创建已验证邮箱的新企业和待激活的首位管理员，需要注册 CSRF 令牌",
  },
  "registration.sendCode": {
    method: "POST",
    path: "/api/web/v1/registration/send-code",
    auth: "anonymous-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "REGISTRATION_DELIVERY_FAILED",
      "REGISTRATION_HUMAN_CHECK_FAILED",
      "REGISTRATION_RATE_LIMITED",
      "REGISTRATION_UNAVAILABLE",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "发出或重发注册邮箱验证码，已有注册会话时需要 CSRF 令牌",
  },
  "registration.session": {
    method: "GET",
    path: "/api/web/v1/registration/session",
    auth: "anonymous",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "REGISTRATION_UNAVAILABLE",
    ],
    summary: "读取当前浏览器的注册进度和人机验证配置",
  },
  "registration.verifyCode": {
    method: "POST",
    path: "/api/web/v1/registration/verify-code",
    auth: "anonymous-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "REGISTRATION_ATTEMPTS_EXHAUSTED",
      "REGISTRATION_CODE_EXPIRED",
      "REGISTRATION_CODE_INVALID",
      "REGISTRATION_UNAVAILABLE",
      "REGISTRATION_VERIFICATION_REQUIRED",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "验证当前注册会话的邮箱验证码，需要注册 CSRF 令牌",
  },
  "salesAttributions.confirm": {
    method: "POST",
    path: "/api/web/v1/sales-attributions/confirm",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "DIRECTORY_ACCESS_DENIED",
      "DIRECTORY_CONFLICT",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "确认已预览的归属变更",
  },
  "salesAttributions.preview": {
    method: "POST",
    path: "/api/web/v1/sales-attributions/preview",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "DIRECTORY_ACCESS_DENIED",
      "DIRECTORY_CONFLICT",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "预览所选商品与出品部门变更",
  },
  "salesAttributions.query": {
    method: "POST",
    path: "/api/web/v1/sales-attributions/query",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "DIRECTORY_ACCESS_DENIED",
      "DIRECTORY_CONFLICT",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "查看菜品与出品部门归属、待核事项或保存回执",
  },
  "session.login": {
    method: "POST",
    path: "/api/web/v1/session",
    auth: "anonymous-write",
    errors: [
      "ACCOUNT_NOT_ACTIVATED",
      "BROWSER_INVALID_CREDENTIALS",
      "BROWSER_SECURITY_CHECK_FAILED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "用邮箱与密码登录网页，签发会话 Cookie 并返回身份与 CSRF 令牌",
  },
  "session.logout": {
    method: "DELETE",
    path: "/api/web/v1/session",
    auth: "session-write",
    errors: [
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
    ],
    summary: "注销当前网页会话并清除会话 Cookie",
  },
  "session.read": {
    method: "GET",
    path: "/api/web/v1/session",
    auth: "session",
    errors: [
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "读取当前网页会话的身份、CSRF 令牌与管理设置权限",
  },
  "shelfLife.list": {
    method: "GET",
    path: "/api/web/v1/shelf-life",
    auth: "session",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "按物品名搜索当前组织的保质期目录",
  },
  "shelfLife.save": {
    method: "POST",
    path: "/api/web/v1/shelf-life",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "SHELF_LIFE_CONFLICT",
      "WEB_API_INVALID_REQUEST",
    ],
    summary:
      "管理员按原值批量新增、修改或删除保质期，同步最近30天台账并安排受影响的PDF更新",
  },
  "storeProfiles.area.save": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/store-profiles/area/save",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORGANIZATION_SERVICE_SUSPENDED",
      "STORE_PROFILE_CONFLICT",
      "STORE_PROFILE_DATE_CONFLICT",
      "STORE_PROFILE_FORBIDDEN",
      "STORE_PROFILE_INVALID",
      "STORE_PROFILE_LIMIT_EXCEEDED",
      "STORE_PROFILE_NOT_FOUND",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "按生效日新增或更正建筑面积、使用面积，允许显式清空",
  },
  "storeProfiles.attachments.archive": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/store-profiles/attachments/archive",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORGANIZATION_SERVICE_SUSPENDED",
      "STORE_PROFILE_CONFLICT",
      "STORE_PROFILE_FORBIDDEN",
      "STORE_PROFILE_INVALID",
      "STORE_PROFILE_NOT_FOUND",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "显式确认后软归档平面图附件，不再出现在普通列表与下载入口",
  },
  "storeProfiles.attachments.content": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/store-profiles/attachments/content",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORGANIZATION_SERVICE_SUSPENDED",
      "STORE_PROFILE_NOT_FOUND",
      "WEB_API_INVALID_REQUEST",
    ],
    summary:
      "实时鉴权后以同源流式响应预览或下载单个附件（非 JSON），disposition 区分 inline 与 attachment",
  },
  "storeProfiles.attachments.downloadUrl": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/store-profiles/attachments/download-url",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORGANIZATION_SERVICE_SUSPENDED",
      "STORE_PROFILE_DOWNLOAD_UNAVAILABLE",
      "STORE_PROFILE_NOT_FOUND",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "每次签发前重查当前读授权，返回短时附件下载链接",
  },
  "storeProfiles.attachments.upload": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/store-profiles/attachments/upload",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORGANIZATION_SERVICE_SUSPENDED",
      "STORE_PROFILE_CONFLICT",
      "STORE_PROFILE_FORBIDDEN",
      "STORE_PROFILE_INVALID",
      "STORE_PROFILE_LIMIT_EXCEEDED",
      "STORE_PROFILE_MEDIA_UNSUPPORTED",
      "STORE_PROFILE_NOT_FOUND",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "经写权限与 MIME 加文件头校验后上传一份平面图附件并递增资料版本",
    maxFileBytes: 52428800,
  },
  "storeProfiles.businessDay.preview": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/store-profiles/business-day/preview",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORGANIZATION_SERVICE_SUSPENDED",
      "STORE_PROFILE_CONFLICT",
      "STORE_PROFILE_FORBIDDEN",
      "STORE_PROFILE_INVALID",
      "STORE_PROFILE_NOT_FOUND",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "展开拟生效的上海营业日窗口，列出受影响的已发布排班日期",
  },
  "storeProfiles.businessDay.save": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/store-profiles/business-day/save",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORGANIZATION_SERVICE_SUSPENDED",
      "STORE_PROFILE_CONFLICT",
      "STORE_PROFILE_FORBIDDEN",
      "STORE_PROFILE_INVALID",
      "STORE_PROFILE_NOT_FOUND",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "按资料版本追加一条门店营业日规则，保留过往规则与发布班表快照",
  },
  "storeProfiles.context": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/store-profiles/context",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORGANIZATION_SERVICE_SUSPENDED",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "读取有门店资料权限的业务企业和上海业务日期",
  },
  "storeProfiles.query": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/store-profiles/query",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORGANIZATION_SERVICE_SUSPENDED",
      "STORE_PROFILE_CONFLICT",
      "STORE_PROFILE_INVALID",
      "STORE_PROFILE_LIMIT_EXCEEDED",
      "STORE_PROFILE_NOT_FOUND",
      "WEB_API_INVALID_REQUEST",
    ],
    summary:
      "查询授权门店摘要或单店详情，按业务日期返回面积与租金。详情按页附历史及附件。",
  },
  "storeProfiles.rent.save": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/store-profiles/rent/save",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORGANIZATION_SERVICE_SUSPENDED",
      "STORE_PROFILE_CONFLICT",
      "STORE_PROFILE_DATE_CONFLICT",
      "STORE_PROFILE_FORBIDDEN",
      "STORE_PROFILE_INVALID",
      "STORE_PROFILE_LIMIT_EXCEEDED",
      "STORE_PROFILE_NOT_FOUND",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "按生效日新增租金变更或按 id 带审计更正既有记录，单位固定元/㎡/日",
  },
  "storeProfiles.rent.void": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/store-profiles/rent/void",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORGANIZATION_SERVICE_SUSPENDED",
      "STORE_PROFILE_CONFLICT",
      "STORE_PROFILE_FORBIDDEN",
      "STORE_PROFILE_INVALID",
      "STORE_PROFILE_NOT_FOUND",
      "WEB_API_INVALID_REQUEST",
    ],
    summary: "确认作废一条租金记录并保留审计",
  },
  "storeProfiles.save": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/store-profiles/save",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORGANIZATION_SERVICE_SUSPENDED",
      "STORE_PROFILE_CONFLICT",
      "STORE_PROFILE_FORBIDDEN",
      "STORE_PROFILE_INVALID",
      "STORE_PROFILE_NOT_FOUND",
      "WEB_API_INVALID_REQUEST",
    ],
    summary:
      "按期望版本保存门店层数与位置；首次写入传 null 并在同一事务确保授权资源",
  },
  "workflows.getEnterpriseWorkflow": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/workflows/get_enterprise_workflow",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
      "WORKFLOW_ACTION_UNKNOWN",
      "WORKFLOW_ADMIN_REQUIRED",
      "WORKFLOW_BUSY",
      "WORKFLOW_CONFIGURATION_REQUIRED",
      "WORKFLOW_CONTROL_REVOKED",
      "WORKFLOW_EMAIL_DISABLED",
      "WORKFLOW_INSTALLATION_MISMATCH",
      "WORKFLOW_PERMISSION_DENIED",
      "WORKFLOW_SOURCE_MAPPING_CONFLICT",
      "WORKFLOW_SOURCE_UNAVAILABLE",
      "WORKFLOW_VERSION_CONFLICT",
      "WORKFLOW_VERSION_INCOMPATIBLE",
    ],
    summary:
      "读取单个自动任务的配置、来源与指定电脑上次读取的乐才门店或企微候选",
  },
  "workflows.getWorkflowStatus": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/workflows/get_workflow_status",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
      "WORKFLOW_ACTION_UNKNOWN",
      "WORKFLOW_ADMIN_REQUIRED",
      "WORKFLOW_BUSY",
      "WORKFLOW_CONFIGURATION_REQUIRED",
      "WORKFLOW_CONTROL_REVOKED",
      "WORKFLOW_EMAIL_DISABLED",
      "WORKFLOW_INSTALLATION_MISMATCH",
      "WORKFLOW_PERMISSION_DENIED",
      "WORKFLOW_SOURCE_MAPPING_CONFLICT",
      "WORKFLOW_SOURCE_UNAVAILABLE",
      "WORKFLOW_VERSION_CONFLICT",
      "WORKFLOW_VERSION_INCOMPATIBLE",
    ],
    summary: "读取运行窗口、未决动作、安装与迁移分页",
  },
  "workflows.listEnterpriseWorkflows": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/workflows/list_enterprise_workflows",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
      "WORKFLOW_ACTION_UNKNOWN",
      "WORKFLOW_ADMIN_REQUIRED",
      "WORKFLOW_BUSY",
      "WORKFLOW_CONFIGURATION_REQUIRED",
      "WORKFLOW_CONTROL_REVOKED",
      "WORKFLOW_EMAIL_DISABLED",
      "WORKFLOW_INSTALLATION_MISMATCH",
      "WORKFLOW_PERMISSION_DENIED",
      "WORKFLOW_SOURCE_MAPPING_CONFLICT",
      "WORKFLOW_SOURCE_UNAVAILABLE",
      "WORKFLOW_VERSION_CONFLICT",
      "WORKFLOW_VERSION_INCOMPATIBLE",
    ],
    summary: "列出企业下的自动任务与配置缺口",
  },
  "workflows.manageWorkflowInstallation": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/workflows/manage_workflow_installation",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
      "WORKFLOW_ACTION_UNKNOWN",
      "WORKFLOW_ADMIN_REQUIRED",
      "WORKFLOW_BUSY",
      "WORKFLOW_CONFIGURATION_REQUIRED",
      "WORKFLOW_CONTROL_REVOKED",
      "WORKFLOW_EMAIL_DISABLED",
      "WORKFLOW_INSTALLATION_MISMATCH",
      "WORKFLOW_PERMISSION_DENIED",
      "WORKFLOW_SOURCE_MAPPING_CONFLICT",
      "WORKFLOW_SOURCE_UNAVAILABLE",
      "WORKFLOW_VERSION_CONFLICT",
      "WORKFLOW_VERSION_INCOMPATIBLE",
    ],
    summary: "登记主机、记录就绪检查和企微候选、切换接管或迁移任务",
  },
  "workflows.manageWorkflowRun": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/workflows/manage_workflow_run",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
      "WORKFLOW_ACTION_UNKNOWN",
      "WORKFLOW_ADMIN_REQUIRED",
      "WORKFLOW_BUSY",
      "WORKFLOW_CONFIGURATION_REQUIRED",
      "WORKFLOW_CONTROL_REVOKED",
      "WORKFLOW_EMAIL_DISABLED",
      "WORKFLOW_INSTALLATION_MISMATCH",
      "WORKFLOW_PERMISSION_DENIED",
      "WORKFLOW_SOURCE_MAPPING_CONFLICT",
      "WORKFLOW_SOURCE_UNAVAILABLE",
      "WORKFLOW_VERSION_CONFLICT",
      "WORKFLOW_VERSION_INCOMPATIBLE",
    ],
    summary: "开始、续租、释放、结束一次运行或校验动作许可",
  },
  "workflows.prepareEnterpriseWorkflowChange": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/workflows/prepare_enterprise_workflow_change",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
      "WORKFLOW_ACTION_UNKNOWN",
      "WORKFLOW_ADMIN_REQUIRED",
      "WORKFLOW_BUSY",
      "WORKFLOW_CONFIGURATION_REQUIRED",
      "WORKFLOW_CONTROL_REVOKED",
      "WORKFLOW_EMAIL_DISABLED",
      "WORKFLOW_INSTALLATION_MISMATCH",
      "WORKFLOW_PERMISSION_DENIED",
      "WORKFLOW_SOURCE_MAPPING_CONFLICT",
      "WORKFLOW_SOURCE_UNAVAILABLE",
      "WORKFLOW_VERSION_CONFLICT",
      "WORKFLOW_VERSION_INCOMPATIBLE",
    ],
    summary: "准备配置、来源或控制状态变更并返回确认摘要及企微投递影响",
  },
  "workflows.recordWorkflowAction": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/workflows/record_workflow_action",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
      "WORKFLOW_ACTION_UNKNOWN",
      "WORKFLOW_ADMIN_REQUIRED",
      "WORKFLOW_BUSY",
      "WORKFLOW_CONFIGURATION_REQUIRED",
      "WORKFLOW_CONTROL_REVOKED",
      "WORKFLOW_EMAIL_DISABLED",
      "WORKFLOW_INSTALLATION_MISMATCH",
      "WORKFLOW_PERMISSION_DENIED",
      "WORKFLOW_SOURCE_MAPPING_CONFLICT",
      "WORKFLOW_SOURCE_UNAVAILABLE",
      "WORKFLOW_VERSION_CONFLICT",
      "WORKFLOW_VERSION_INCOMPATIBLE",
    ],
    summary: "读取动作库存、登记动作意图或登记可信回执",
  },
  "workflows.saveEnterpriseWorkflow": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/workflows/save_enterprise_workflow",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
      "WORKFLOW_ACTION_UNKNOWN",
      "WORKFLOW_ADMIN_REQUIRED",
      "WORKFLOW_BUSY",
      "WORKFLOW_CONFIGURATION_REQUIRED",
      "WORKFLOW_CONTROL_REVOKED",
      "WORKFLOW_EMAIL_DISABLED",
      "WORKFLOW_INSTALLATION_MISMATCH",
      "WORKFLOW_PERMISSION_DENIED",
      "WORKFLOW_SOURCE_MAPPING_CONFLICT",
      "WORKFLOW_SOURCE_UNAVAILABLE",
      "WORKFLOW_VERSION_CONFLICT",
      "WORKFLOW_VERSION_INCOMPATIBLE",
    ],
    summary: "按预览摘要提交自动任务变更",
  },
  "workflows.wecomNotifications": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/workflows/wecom_notifications",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
      "WORKFLOW_ACTION_UNKNOWN",
      "WORKFLOW_ADMIN_REQUIRED",
      "WORKFLOW_BUSY",
      "WORKFLOW_CONFIGURATION_REQUIRED",
      "WORKFLOW_CONTROL_REVOKED",
      "WORKFLOW_EMAIL_DISABLED",
      "WORKFLOW_INSTALLATION_MISMATCH",
      "WORKFLOW_PERMISSION_DENIED",
      "WORKFLOW_SOURCE_MAPPING_CONFLICT",
      "WORKFLOW_SOURCE_UNAVAILABLE",
      "WORKFLOW_VERSION_CONFLICT",
      "WORKFLOW_VERSION_INCOMPATIBLE",
    ],
    summary: "管理企业台账自动投递规则，核对各业务企微投递结果",
  },
  "workflows.wecomRobots": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/workflows/wecom_robots",
    auth: "session-write",
    errors: [
      "AUTHORIZATION_ADMIN_REQUIRED",
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "WEB_API_INVALID_REQUEST",
      "WECOM_ROBOT_DISABLED",
      "WECOM_ROBOT_ENTERPRISE_REQUIRED",
      "WECOM_ROBOT_IDENTITY_IN_USE",
      "WECOM_ROBOT_KEY_UNAVAILABLE",
      "WECOM_ROBOT_NOT_FOUND",
      "WECOM_ROBOT_TARGET_NOT_BOUND",
      "WECOM_ROBOT_TARGET_NOT_FOUND",
      "WECOM_ROBOT_TARGET_STATE_CONFLICT",
      "WECOM_ROBOT_VERSION_CONFLICT",
      "WORKFLOW_ACTION_UNKNOWN",
      "WORKFLOW_ADMIN_REQUIRED",
      "WORKFLOW_BUSY",
      "WORKFLOW_CONFIGURATION_REQUIRED",
      "WORKFLOW_CONTROL_REVOKED",
      "WORKFLOW_EMAIL_DISABLED",
      "WORKFLOW_INSTALLATION_MISMATCH",
      "WORKFLOW_PERMISSION_DENIED",
      "WORKFLOW_SOURCE_MAPPING_CONFLICT",
      "WORKFLOW_SOURCE_UNAVAILABLE",
      "WORKFLOW_VERSION_CONFLICT",
      "WORKFLOW_VERSION_INCOMPATIBLE",
    ],
    summary: "管理业务企业的企业微信机器人与接收对象",
  },
  "workforce.command": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/workforce/command",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORGANIZATION_SERVICE_SUSPENDED",
      "WEB_API_INVALID_REQUEST",
      "WORKFORCE_CONFLICT",
      "WORKFORCE_FORBIDDEN",
      "WORKFORCE_INVALID",
      "WORKFORCE_NOT_FOUND",
      "WORKFORCE_ROBOT_UNAVAILABLE",
      "WORKFORCE_SELF_APPROVAL",
      "WORKFORCE_UNBOUND",
    ],
    summary: "配置门店人事或办理排班、打卡、补卡与核对",
  },
  "workforce.context": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/workforce/context",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORGANIZATION_SERVICE_SUSPENDED",
      "WEB_API_INVALID_REQUEST",
      "WORKFORCE_CONFLICT",
      "WORKFORCE_FORBIDDEN",
      "WORKFORCE_INVALID",
      "WORKFORCE_NOT_FOUND",
      "WORKFORCE_ROBOT_UNAVAILABLE",
      "WORKFORCE_SELF_APPROVAL",
      "WORKFORCE_UNBOUND",
    ],
    summary: "读取本人可用的打卡身份和人事管理门店",
  },
  "workforce.query": {
    method: "POST",
    path: "/api/web/v1/orgs/:orgId/workforce/query",
    auth: "session-write",
    errors: [
      "BROWSER_ACCESS_DENIED",
      "BROWSER_SECURITY_CHECK_FAILED",
      "BROWSER_SIGN_IN_REQUIRED",
      "INTERNAL_ERROR",
      "ORGANIZATION_SERVICE_SUSPENDED",
      "WEB_API_INVALID_REQUEST",
      "WORKFORCE_CONFLICT",
      "WORKFORCE_FORBIDDEN",
      "WORKFORCE_INVALID",
      "WORKFORCE_NOT_FOUND",
      "WORKFORCE_ROBOT_UNAVAILABLE",
      "WORKFORCE_SELF_APPROVAL",
      "WORKFORCE_UNBOUND",
    ],
    summary: "查询门店人事配置、班表、出勤和补卡",
  },
} as const satisfies Record<string, WebApiRouteMeta>;

export type WebApiRouteId = keyof typeof webApiRoutes;
