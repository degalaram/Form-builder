import z, { ZodError, ZodNumber, ZodOptional } from "zod";
import { BuilderFormData } from "./builder";

function getValidationSchemaFromFormSchema(builderSchema: BuilderFormData[]): z.ZodObject<any> {
  let schema = z.object({});

  builderSchema.forEach((question, idx) => {
    switch (question.inputType) {
      case "text": {
        let textSchema = z.string();
        if (question.isRequired) {
          textSchema = textSchema
            .min(question.minLength, `Minimum length is ${question.minLength}`)
            .max(question.maxLength, `Maximum length is ${question.maxLength}`);
        } else {
          textSchema = textSchema
            .transform((v) => (v === "" ? undefined : v))
            .optional();
        }
        schema = schema.extend({ [`text-${idx}`]: textSchema });
        break;
      }

      case "number": {
        const numberTransform = z
          .string()
          .transform((v) => (v === "" ? undefined : Number(v)));

        let ns: ZodNumber | ZodOptional<ZodNumber> = z.number();
        if (question.minValue != null) {
          ns = ns.min(question.minValue, `Minimum value is ${question.minValue}`);
        }
        if (question.maxValue != null) {
          ns = ns.max(question.maxValue, `Maximum value is ${question.maxValue}`);
        }
        if (!question.isRequired) {
          ns = ns.optional();
        }

        schema = schema.extend({
          [`number-${idx}`]: numberTransform.pipe(ns),
        });
        break;
      }

      case "options": {
        const allowedLiterals = question.options.map((o) => z.literal(o.value));

        // Ensure allowedLiterals has at least one element before casting to tuple
        const tupleType =
          allowedLiterals.length > 0
            ? (allowedLiterals as [z.ZodTypeAny, ...z.ZodTypeAny[]])
            : ([z.literal("")] as [z.ZodTypeAny, ...z.ZodTypeAny[]]);

        const optionSchema = z
          .string()
          .transform((v) => (v === "" ? undefined : v));

        schema = schema.extend({
          [`select-${idx}`]: question.isRequired
            ? optionSchema.pipe(z.union(tupleType))
            : optionSchema.optional(),
        });
        break;
      }
    }
  });

  return schema;
}

export default getValidationSchemaFromFormSchema;

export function getValidationErrors(error: ZodError): Record<string, string> {
  if (!(error instanceof ZodError)) return {};
  const messages: Record<string, string> = {};
  error.issues.forEach((issue) => {
    messages[issue.path[0] as string] =
      issue.message === "Invalid input"
        ? "This field is required"
        : issue.message;
  });
  return messages;
}
