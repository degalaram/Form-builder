import { useCallback, useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";

import Button, { COLOR, INTENT, SIZE } from "./components/Button/Button";
import ErrorBoundary from "./components/ErrorBoundary/ErrorBoundary";
import { BuilderFormData } from "./schemas/builder";
import {
  addSchema,
  createDraftEntry,
  deleteDraftEntry,
  deleteQuestionFromSchema,
  getDraftEntry,
  getSchemas,
  updateSchema,
} from "./services/api";
import { getView, setView } from "./services/storage";
import Builder from "./views/Builder/Builder";
import Renderer from "./views/Renderer/Renderer";

function App() {
  const [builderFormSchema, setBuilderFormSchema] = useState<
    { id: string; data: BuilderFormData[] }[] | null
  >(null);
  const [viewMode, setViewMode] = useState(getView());
  const [isLoading, setIsLoading] = useState(true);
  const [initialDraftEntry, setInitialDraftEntry] =
    useState<BuilderFormData | null>(null);
  const [hasError, setHasError] = useState(false);

  const toggleViewMode = useCallback(() => {
    setViewMode((prev) => {
      const newView = prev === "builder" ? "preview" : "builder";
      setView(newView);
      return newView;
    });
  }, []);

  const handleBuilderFormDataChange = useCallback(
    async (
      data: BuilderFormData,
      isNewEntry: boolean,
      schemaId?: string,
      questionId?: number
    ) => {
      try {
        // Update case
        if (schemaId && typeof questionId === "number") {
          const updatedData = await updateSchema(data, schemaId, questionId);
          if (!isNewEntry) {
            setBuilderFormSchema(updatedData);
          }
          return;
        }
        // New entry case
        if (isNewEntry) {
          await createDraftEntry(data);
        }
      } catch {
        toast.error("Something went wrong while saving data");
      }
    },
    []
  );

  const handleBuilderFormSubmit = useCallback(
    async (data: BuilderFormData, schemaId?: string) => {
      try {
        await addSchema([data], schemaId);
        const [schemas] = await Promise.all([getSchemas(), deleteDraftEntry()]);
        setBuilderFormSchema(schemas);
        setInitialDraftEntry(null);
        toast.success("Question added successfully");
      } catch {
        toast.error("Something went wrong while adding the question");
      }
    },
    []
  );

  const handleQuestionRemove = useCallback(
    async (schemaId: string, questionId: number) => {
      try {
        await deleteQuestionFromSchema(schemaId, questionId);
        const updatedData = await getSchemas();
        setBuilderFormSchema(updatedData);
      } catch {
        toast.error("Something went wrong while removing the question");
      }
    },
    []
  );

  useEffect(() => {
    Promise.all([getSchemas(), getDraftEntry()])
      .then(([schemas, draftEntry]) => {
        setBuilderFormSchema(schemas);
        setInitialDraftEntry(draftEntry);
        setIsLoading(false);
      })
      .catch(() => {
        toast.error("Something went wrong while fetching data");
        setHasError(true);
      });
  }, []);

  if (hasError) {
    throw new Error("Unable to load data");
  }

  return (
    <main className="mx-auto flex max-w-screen-xl flex-col p-6">
      {isLoading ? (
        <div>
          {Array.from({ length: 14 }).map((_, i) => (
            <div
              key={i}
              className="mb-4 h-12 w-full animate-pulse rounded bg-color-background"
            />
          ))}
        </div>
      ) : (
        <>
          <Button
            color={COLOR.primary}
            intent={INTENT.secondary}
            size={SIZE.md}
            onClick={toggleViewMode}
            className="self-end"
            disabled={!builderFormSchema}
          >
            Switch to {viewMode === "builder" ? "Preview" : "Builder"}
          </Button>

          {viewMode === "builder" ? (
            <Builder
              onQuestionRemove={handleQuestionRemove}
              builderFormData={builderFormSchema?.[0]?.data ?? []}
              onSubmit={handleBuilderFormSubmit}
              schemaId={builderFormSchema?.[0]?.id}
              onChange={handleBuilderFormDataChange}
              draftEntry={initialDraftEntry}
            />
          ) : (
            <Renderer schema={builderFormSchema?.[0]?.data ?? []} />
          )}
        </>
      )}
    </main>
  );
}

function Root() {
  return (
    <ErrorBoundary>
      <App />
      <ToastContainer position="top-right" autoClose={2000} />
    </ErrorBoundary>
  );
}

export default Root;
