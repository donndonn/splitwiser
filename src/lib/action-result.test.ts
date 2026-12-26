import { describe, expect, it } from "vitest";
import { UserError, actionResult, errorMessage, unwrap } from "./action-result";

describe("action results", () => {
  it("carries a value through", async () => {
    expect(unwrap(await actionResult(async () => 7))).toBe(7);
  });

  it("carries a user-facing message to the client", async () => {
    const result = await actionResult(async () => {
      throw new UserError("That username is already taken");
    });
    expect(result).toEqual({
      ok: false,
      error: "That username is already taken",
    });
    let caught: unknown;
    try {
      unwrap(result);
    } catch (err) {
      caught = err;
    }
    expect(errorMessage(caught, "Could not save")).toBe(
      "That username is already taken",
    );
  });

  it("rethrows everything else, such as redirects and bugs", async () => {
    const redirect = new Error("NEXT_REDIRECT");
    await expect(
      actionResult(async () => {
        throw redirect;
      }),
    ).rejects.toBe(redirect);
  });

  it("hides messages that were not written for people", () => {
    expect(
      errorMessage(new Error("connection refused"), "Could not save"),
    ).toBe("Could not save");
  });
});
