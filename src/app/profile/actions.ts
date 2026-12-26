"use server";

import { and, eq, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireUser } from "@/lib/auth-guards";
import { readAvatarImageFromFormData } from "@/lib/avatar";
import { setAvatarWithoutUpload, uploadAvatar } from "@/lib/avatar-store";
import { validateUsername } from "@/lib/friends";
import { parseVenmoUsername } from "@/lib/venmo";
import {
  UserError,
  actionResult,
  type ActionResult,
} from "@/lib/action-result";

const MAX_NAME_LENGTH = 50;

export async function updateProfileAction(formData: FormData): Promise<ActionResult> {
  return actionResult(() => updateProfile(formData));
}

async function updateProfile(formData: FormData) {
  const user = await requireUser("/profile");
  const name = String(formData.get("name") ?? "").trim();
  const usernameRaw = String(formData.get("username") ?? "");
  const venmoUsername = parseVenmoUsername(String(formData.get("venmo") ?? ""));

  if (!name) {
    throw new UserError("Display name is required");
  }
  if (name.length > MAX_NAME_LENGTH) {
    throw new UserError(`Display name must be ${MAX_NAME_LENGTH} characters or fewer`);
  }

  const username = validateUsername(usernameRaw);

  const [taken] = await db
    .select({ id: users.id })
    .from(users)
    .where(
      and(
        sql`lower(${users.username}) = ${username}`,
        ne(users.id, user.id),
      ),
    )
    .limit(1);

  if (taken) {
    throw new UserError("That username is already taken");
  }

  await db
    .update(users)
    .set({ name, username, venmoUsername })
    .where(eq(users.id, user.id));

  revalidatePath("/profile");
  revalidatePath("/");
  revalidatePath("/friends");
}

function revalidateAvatar() {
  // Avatars show on most pages.
  revalidatePath("/", "layout");
}

export async function uploadAvatarAction(formData: FormData): Promise<ActionResult> {
  return actionResult(() => saveUploadedAvatar(formData));
}

async function saveUploadedAvatar(formData: FormData) {
  const user = await requireUser("/profile");
  const upload = readAvatarImageFromFormData(formData);
  await uploadAvatar(db, user.id, upload);
  revalidateAvatar();
}

export async function switchToAccountPhotoAction() {
  const user = await requireUser("/profile");
  await setAvatarWithoutUpload(db, user.id, "account");
  revalidateAvatar();
}

export async function removeAvatarAction() {
  const user = await requireUser("/profile");
  await setAvatarWithoutUpload(db, user.id, "none");
  revalidateAvatar();
}
