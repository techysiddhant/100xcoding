"use server";

import { getSession } from "@/lib/getSession";
import { getSignedUrlForS3Object } from "@/lib/s3";
import { appendDateToFileName } from "@/lib/utils";
import { profilePhotoSchema } from "@/lib/zod";
import { parseWithZod } from "@conform-to/zod";
import { redirect } from "next/navigation";
async function createUploadUrlAction(key: string, type: string) {
  return await getSignedUrlForS3Object(key, type);
}
export async function updateProfilePhoto(prevState: any, formData: FormData) {
  // Check auth user
  const data = await getSession();

  if (!data || !data.session || !data.user) {
    redirect("/sign-in?callbackUrl=/settings");
  }
  const user = data.user;
  const submission = parseWithZod(formData, { schema: profilePhotoSchema });
  if (submission.status !== "success") {
    return submission.reply();
  }
  const image = submission.value.image;
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
  if (!allowedTypes.includes(image?.type!)) {
    return {
      status: 400,
      message: "Only JPEG, JPG, and PNG files are allowed.",
    };
  }
  const fileNameWithDate = appendDateToFileName(image?.name!);
  console.log("FILENAME WITH DATE", fileNameWithDate);
  const modifiedFile = new File([image as Blob], fileNameWithDate, {
    type: image?.type,
  });
  const uploadUrl = await createUploadUrlAction(fileNameWithDate, image?.type!);
  const response = await fetch(uploadUrl, {
    method: "PUT",
    body: modifiedFile,
  });
  if (response.ok && response.status === 200) {
    // console.log(response);
    // TODO update filename in db
  } else {
    // console.log(response);
  }
}
