import z, { ZodError } from "zod";

const BaseInputSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(255),
  description: z.string().nullable(),
  isRequired: z
    .string()
    .optional()
    .transform((v) => v === "on")
    .pipe(z.boolean()),
});

export const TextInputSchema = BaseInputSchema.extend({
  inputType: z.literal("text"),
  maxLength: z
    .string()
    .transform(Number)
    .pipe(z.number().min(3).max(255))
    .default(255),
  minLength: z
    .string()
    .transform(Number)
    .pipe(z.number().min(3).max(255))
    .default(3),
});

export const NumberInputSchema = BaseInputSchema.extend({
  inputType: z.literal("number"),
  maxValue: z
    .string()
    .transform((v) => (v === "" ? null : Number(v)))
    .pipe(z.number().nullable()),
  minValue: z
    .string()
    .transform((v) => (v === "" ? null : Number(v)))
    .pipe(z.number().nullable()),
});

export const SelectInputSchema = BaseInputSchema.extend({
  inputType: z.literal("options"),
  options: z
    .array(
      z.object({
        label: z.string().min(1).max(255),
        value: z.string().min(1).max(255),
      }),
    )
    .min(1, "At least one option is required"),
});

export const BuilderFormSchema = z.union([
  TextInputSchema,
  NumberInputSchema,
  SelectInputSchema,
]);

export type BuilderFormData = z.infer<typeof BuilderFormSchema>;
export interface ErrorMessages {
  title?: string | null;
  description?: string | null;
  isRequired?: string | null;
  maxLength?: string | null;
  minLength?: string | null;
  maxValue?: string | null;
  minValue?: string | null;
  options?: { [key: number]: string | null };
}

export function getBuilderSchemaErrors(error: ZodError): ErrorMessages {
  if (!(error instanceof ZodError)) return {};
  const errorMessages: ErrorMessages = {};
  error.issues.forEach((issue) => {
    if (issue.path[0] === "options") {
      errorMessages.options ??= {};
      errorMessages.options[Number(issue.path[1])] = issue.message;
    } else {
      errorMessages[issue.path[0] as keyof ErrorMessages] = issue.message;
    }
  });
  return errorMessages;
}
