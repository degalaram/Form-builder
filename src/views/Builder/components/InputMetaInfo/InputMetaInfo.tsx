import { Trash2 } from "lucide-react";
import { useCallback, useState } from "react";

import Button, { COLOR, INTENT } from "~/components/Button/Button";
import Input from "~/components/Input/Input";
import { InputType } from "~/constants";
import {
  BuilderFormData,
  BuilderFormNumberInputData,
  BuilderFormTextInputData,
  ErrorMessages
} from "~/schemas/builder";

export interface InputMetaInfoProps {
  type: InputType;
  errorMessages: ErrorMessages;
  initialState?: BuilderFormData;
}

function getInitialState(initialState?: BuilderFormData) {
  if (initialState?.inputType === "options") {
    return initialState.options.map((option, idx) => ({
      id: idx,
      defaultValue: option.value
    }));
  }
  return [{ id: 0, defaultValue: "" }];
}

function InputMetaInfo({ type, errorMessages, initialState }: InputMetaInfoProps) {
  const [optionIds, setOptionIds] = useState(getInitialState(initialState));

  const handleAddOption = useCallback(() => {
    setOptionIds((prev) => {
      const lastItem = prev[prev.length - 1];
      return [...prev, { id: lastItem.id + 1, defaultValue: "" }];
    });
  }, []);

  const handleRemoveOption = useCallback((id: number) => {
    setOptionIds((prev) => prev.filter((i) => i.id !== id));
  }, []);

  if (type === "text") {
    return (
      <div className="mb-8 inline-flex flex-col">
        <Input
          label="Minimum length"
          placeholder="3"
          name="minLength"
          type="number"
          error={errorMessages.minLength}
          defaultValue={(initialState as BuilderFormTextInputData)?.minLength}
        />
        <Input
          label="Maximum length"
          placeholder="255"
          name="maxLength"
          type="number"
          error={errorMessages.maxLength}
          defaultValue={(initialState as BuilderFormTextInputData)?.maxLength}
        />
      </div>
    );
  }

  if (type === "number") {
    return (
      <div className="mb-8 inline-block">
        <Input
          label="Minimum value"
          placeholder="0"
          name="minValue"
          type="number"
          error={errorMessages.minValue}
          defaultValue={(initialState as BuilderFormNumberInputData)?.minValue}
        />
        <Input
          label="Maximum value"
          placeholder="100"
          name="maxValue"
          type="number"
          error={errorMessages.maxValue}
          defaultValue={(initialState as BuilderFormNumberInputData)?.maxValue}
        />
      </div>
    );
  }

  if (type === "options") {
    return (
      <div className="mb-8 flex flex-col">
        {optionIds.map((item, idx) => (
          <div className="flex items-center" key={item.id}>
            <Input
              label={`Option ${idx + 1}`}
              placeholder="Option value"
              name={`option-${item.id}`}
              error={errorMessages.options?.[item.id]}
              defaultValue={item.defaultValue}
            />
            <Button
              type="button"
              intent={INTENT.icon}
              color={COLOR.error}
              disabled={optionIds.length === 1}
              onClick={() => handleRemoveOption(item.id)}
            >
              <Trash2 />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          onClick={handleAddOption}
          intent={INTENT.secondary}
          color={COLOR.primary}
        >
          Add option
        </Button>
      </div>
    );
  }

  return null;
}

export default InputMetaInfo;
