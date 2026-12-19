export function downloadText(
  content: string,
  filename: string,
  mime = "text/plain;charset=utf-8"
): void {
  if (!content.length) {
    throw new Error("There is no output to download.");
  }

  const blob = new Blob([content], { type: mime });

  const url = URL.createObjectURL(blob);

  try {
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = filename;

    document.body.appendChild(anchor);

    anchor.click();
    anchor.remove();
  } finally {
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 10000);
  }
}

export async function copyText(
  content: string
): Promise<void> {
  if (!content.length) {
    throw new Error("There is no output to copy.");
  }

  if (!navigator.clipboard?.writeText) {
    throw new Error(
      "Clipboard access is unavailable. Select the output and copy it manually."
    );
  }

  await navigator.clipboard.writeText(content);
}