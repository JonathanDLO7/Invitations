type ErrorReporter = (
  scope: string,
  error: unknown,
  context?: Record<string, unknown>,
) => void;

const sensitiveKeyPattern = /token|password|secret|authorization|cookie|email|phone/i;

let externalReporter: ErrorReporter | null = null;

export function setErrorReporter(reporter: ErrorReporter | null) {
  externalReporter = reporter;
}

function sanitizeContext(context?: Record<string, unknown>) {
  if (!context) return undefined;

  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(context)) {
    clean[key] = sensitiveKeyPattern.test(key) ? "[redacted]" : value;
  }
  return clean;
}

function describe(error: unknown) {
  if (error instanceof Error) {
    return { name: error.name, message: error.message };
  }
  return { name: "UnknownError", message: String(error) };
}

export function reportError(
  scope: string,
  error: unknown,
  context?: Record<string, unknown>,
) {
  const safeContext = sanitizeContext(context);
  const details = describe(error);

  console.error(
    JSON.stringify({
      level: "error",
      scope,
      error: details,
      context: safeContext ?? null,
      at: new Date().toISOString(),
    }),
  );

  try {
    externalReporter?.(scope, error, safeContext);
  } catch (reportingError) {
    void reportingError;
  }
}
