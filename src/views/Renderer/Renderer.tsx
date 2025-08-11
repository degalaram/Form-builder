import { useCallback, useMemo, useState } from "react";
import { toast } from "react-toastify";

import Button, { COLOR, INTENT } from "~/components/Button/Button";
import Input from "~/components/Input/Input";
import SelectInput from "~/components/SelectInput/SelectInput";
import { BuilderFormData } from "~/schemas/builder";
import getValidationSchemaFromFormSchema from "~/schemas/renderer";

import { parseFormData } from "./utils";

export interface RendererProps {
  schema: BuilderFormData[];
}

function FormInputs({
  inputInfo,
  index,
  errorMessages,
}: {
  inputInfo: BuilderFormData;
  index: number;
  errorMessages: Record<string, string>;
}) {
  switch (inputInfo.inputType) {
    case "text":
      return (
        <Input
          label={inputInfo.title}
          placeholder={inputInfo.description ?? ""}
          name={`text-${index}`}
          containerClassName="mb-4"
          error={errorMessages[`text-${index}`]}
        />
      );
    case "number":
      return (
        <Input
          label={inputInfo.title}
          placeholder={inputInfo.description ?? ""}
          type="number"
          name={`number-${index}`}
          containerClassName="mb-4"
          error={errorMessages[`number-${index}`]}
        />
      );
    case "options":
      return (
        <SelectInput
          label={inputInfo.title}
          name={`select-${index}`}
          options={inputInfo.options}
          ariaLabel={inputInfo.title}
          className="mb-2"
          containerClassName="mb-4"
          error={errorMessages[`select-${index}`]}
        />
      );
    default:
      return null;
  }
}

function Renderer({ schema }: RendererProps) {
  const [errorMessages, setErrorMessages] = useState<Record<string, string>>(
    {},
  );

  const validationSchema = useMemo(
    () => getValidationSchemaFromFormSchema(schema),
    [schema],
  );

  const onSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      const result = parseFormData(formData, validationSchema);

      if (result.data) {
        toast.success("Form submitted successfully!");
        setErrorMessages({});
      } else if (result.errorMessages) {
        setErrorMessages(result.errorMessages);
      }
    },
    [validationSchema],
  );

  return (
    <div>
      <h1 className="mb-8">Preview</h1>
      <div className="mx-auto max-w-3xl">
        <form onSubmit={onSubmit} className="flex flex-col">
          {schema.map((input, index) => (
            <FormInputs
              key={index}
              inputInfo={input}
              index={index}
              errorMessages={errorMessages}
            />
          ))}
          <Button type="submit" intent={INTENT.primary} color={COLOR.primary}>
            Submit
          </Button>
        </form>
      </div>
    </div>
  );
}

export default Renderer;
