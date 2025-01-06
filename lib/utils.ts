import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
export const sliceText = (text: string, count: number = 30) => {
  return text.length > count ? `${text.slice(0, count)}...` : text;
};

export const convertFileToUrl = (file: File) => URL.createObjectURL(file);
export const getErrorMessage = (error: unknown): string => {
  let message: string;
  if (error instanceof Error) {
    message = error.message;
  } else if (typeof error === "string") {
    message = error;
  } else {
    message = "Something went wrong";
  }

  return message;
};
export function getImageUrl(image: string) {
  if (image.startsWith("http")) return image;
  return `${process.env.NEXT_PUBLIC_BUCKET_URL as string}/${image}`;
}
export const validateFileType = (
  file: File,
  allowedTypes: string[]
): boolean => {
  return allowedTypes.includes(file.type);
};
export function checkFileSize(fileSize: number, maxSizeInMB: number) {
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  if (fileSize > maxSizeInBytes) {
    return false;
  }
  return true;
}
export function appendDateToFileName(fileName: string): string {
  const currentDate = new Date();
  const formattedDate = currentDate.toISOString(); // Format: YYYY-MM-DD
  const extensionIndex = fileName.lastIndexOf(".");
  if (extensionIndex !== -1) {
    const baseName = fileName.slice(0, extensionIndex);
    const extension = fileName.slice(extensionIndex);
    return `${baseName}_${formattedDate}${extension}`;
  } else {
    return `${fileName}_${formattedDate}`;
  }
}
