"use server";

import { getSession } from "@/lib/getSession";
import { getSignedUrlForS3Object } from "@/lib/s3";
import { appendDateToFileName } from "@/lib/utils";
import { profilePhotoSchema } from "@/lib/zod";
import { redirect } from "next/navigation";
import { z } from "zod";
async function createUploadUrlAction(key: string, type: string) {
  return await getSignedUrlForS3Object(key, type);
}
type CreateProfilePhotoSchema = z.infer<typeof profilePhotoSchema>;
export async function updateProfilePhoto(values: CreateProfilePhotoSchema) {
  // Check auth user
  const data = await getSession();

  if (!data || !data.session || !data.user) {
    redirect("/sign-in?callbackUrl=/settings");
  }
  const result = profilePhotoSchema.safeParse(values);
  if (result.error) {
    return { success: false, error: result.error.format() };
  }
  const image = values.image;
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
  if (!allowedTypes.includes(image?.type!)) {
    return {
      status: 400,
      message: "Only JPEG, JPG, and PNG files are allowed.",
      success: false,
    };
  }
  const fileNameWithDate = appendDateToFileName(image?.name!);
  const modifiedFile = new File([image as Blob], fileNameWithDate, {
    type: image?.type,
  });
  const uploadUrl = await createUploadUrlAction(fileNameWithDate, image?.type!);
  const response = await fetch(uploadUrl, {
    method: "PUT",
    body: modifiedFile,
  });
  if (response.ok && response.status === 200) {
    return {
      status: response.status,
      success: true,
      message: "File uploaded successfully.",
      image: fileNameWithDate,
    };
  } else {
    return {
      success: false,
      status: response.status,
      error: response.statusText,
      message: "Something went wrong.",
    };
  }
}
