export const canShareFiles =
  typeof navigator !== "undefined" &&
  typeof navigator.canShare === "function" &&
  navigator.canShare({
    files: [new File([""], "x.pdf", { type: "application/pdf" })],
  });
