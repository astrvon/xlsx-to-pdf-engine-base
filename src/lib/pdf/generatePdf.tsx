import { generate } from "@pdfme/generator";
import type { Template } from "@pdfme/common";
import { table, text, multiVariableText } from "@pdfme/schemas";

export const generatePdf = async (
  template: Template,
  inputs: Record<string, unknown>[],
): Promise<string> => {
  const safeInputs = inputs.map((obj) =>
    Object.fromEntries(
      Object.entries(obj).map(([key, val]) => {
        if (Array.isArray(val) && Array.isArray(val[0]))
          return [key, JSON.stringify(val)];
        return [key, val ?? ""];
      }),
    ),
  );

  const pdfBytes = await generate({
    template,
    inputs: safeInputs,
    plugins: { table, text, multiVariableText },
  });
  const blob = new Blob([pdfBytes], { type: "application/pdf" });
  return URL.createObjectURL(blob);
};
