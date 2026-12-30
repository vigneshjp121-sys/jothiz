import React from "react";

/**
 * Renders structured JSON-LD metadata safely.
 * Escapes `<` to prevent premature `</script>` termination.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const safeJson = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}
