/**
 * An error whose message is written for the person using the app. Anything
 * else (a dropped connection, a bug) should show a generic message instead.
 */
export class UserError extends Error {}

/**
 * What a server action returns when it can fail in a way worth explaining.
 * Next.js replaces thrown messages with a generic one in production, so the
 * message has to travel as a value.
 */
export type ActionResult<T = void> =
  { ok: true; value: T } | { ok: false; error: string };

/** Server side: turn a thrown UserError into a value. Redirects pass through. */
export async function actionResult<T>(
  work: () => Promise<T>,
): Promise<ActionResult<T>> {
  try {
    return { ok: true, value: await work() };
  } catch (err) {
    if (err instanceof UserError) return { ok: false, error: err.message };
    throw err;
  }
}

/** Client side: the action's value, or its message as a UserError. */
export function unwrap<T>(result: ActionResult<T>): T {
  if (!result.ok) throw new UserError(result.error);
  return result.value;
}

/** The message to show for a caught error. */
export function errorMessage(err: unknown, fallback: string): string {
  return err instanceof UserError ? err.message : fallback;
}
