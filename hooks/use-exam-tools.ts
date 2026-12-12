import * as React from "react";
import type { Mode, Ticket, StudyContent, ProgressState } from "@/lib/trainer-types";

export function useExamTools(
  data: StudyContent | null,
  progress: ProgressState,
  changeMode: (mode: Mode) => void,
  setSelectedTicket: (ticket: Ticket) => void,
) {
  const progressRef = React.useRef(progress);
  const dataRef = React.useRef(data);

  React.useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  React.useEffect(() => {
    dataRef.current = data;
  }, [data]);

  React.useEffect(() => {
    if (!data) return;
    const documentWithContext = document as Document & {
      modelContext?: {
        registerTool: (
          tool: {
            name: string;
            title: string;
            description: string;
            inputSchema: Record<string, unknown>;
            annotations?: { readOnlyHint?: boolean; untrustedContentHint?: boolean };
            execute: (input: unknown) => unknown | Promise<unknown>;
          },
          options?: { signal?: AbortSignal },
        ) => void | Promise<void>;
      };
    };
    const context = documentWithContext.modelContext;
    if (!context?.registerTool) return;
    const lifecycle = new AbortController();

    const register = async () => {
      await context.registerTool(
        {
          name: "open_exam_ticket",
          title: "Открыть экзаменационный билет",
          description:
            "Открывает на экране билет по его номеру, включая каркас ответа и полный конспект.",
          inputSchema: {
            type: "object",
            properties: { number: { type: "integer", minimum: 1, maximum: 70 } },
            required: ["number"],
            additionalProperties: false,
          },
          annotations: { readOnlyHint: false, untrustedContentHint: false },
          execute(input) {
            const number = Number((input as { number?: unknown })?.number);
            const ticket = dataRef.current?.tickets.find((item) => item.number === number);
            if (!ticket) throw new Error("Билет с таким номером не найден");
            changeMode("tickets");
            setSelectedTicket(ticket);
            return { opened: true, number: ticket.number, title: ticket.title };
          },
        },
        { signal: lifecycle.signal },
      );
      await context.registerTool(
        {
          name: "get_exam_progress",
          title: "Получить прогресс подготовки",
          description: "Возвращает количество изученных билетов, разобранных кейсов и точность теста.",
          inputSchema: { type: "object", properties: {}, additionalProperties: false },
          annotations: { readOnlyHint: true, untrustedContentHint: false },
          execute() {
            const current = progressRef.current;
            return {
              knownTickets: Object.values(current.ratings).filter((rating) => rating === 3).length,
              learningTickets: Object.values(current.ratings).filter(
                (rating) => rating > 0 && rating < 3,
              ).length,
              solvedCases: current.solvedCases.length,
              quizAccuracy: current.quizAnswered
                ? Math.round((current.quizCorrect / current.quizAnswered) * 100)
                : null,
            };
          },
        },
        { signal: lifecycle.signal },
      );
    };
    void register().catch(() => undefined);
    return () => lifecycle.abort();
  }, [changeMode, data, setSelectedTicket]);
}
