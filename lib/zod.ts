import { object, string, z } from "zod";
const getPasswordSchema = (type: "password" | "confirmPassword") =>
  string({ required_error: `${type} is required` })
    .min(8, `${type} must be atleast 8 characters`)
    .max(32, `${type} can not exceed 32 characters`);

const getEmailSchema = () =>
  string({ required_error: "Email is required" })
    .min(1, "Email is required")
    .email("Invalid email");

const getNameSchema = () =>
  string({ required_error: "Name is required" })
    .min(1, "Name is required")
    .max(50, "Name must be less than 50 characters");

export const signUpSchema = object({
  name: getNameSchema(),
  email: getEmailSchema(),
  password: getPasswordSchema("password"),
});
export const signInSchema = object({
  email: getEmailSchema(),
  password: getPasswordSchema("password"),
});
export const forgotPasswordSchema = object({
  email: getEmailSchema(),
});
export const resetPasswordSchema = object({
  password: getPasswordSchema("password"),
  confirmPassword: getPasswordSchema("confirmPassword"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});
export const profilePhotoSchema = z.object({
  image: z
    .custom<File>((file) => {
      if (!file) return true; // Optional field

      const validTypes = ["image/png", "image/jpeg", "image/jpg"];
      if (!validTypes.includes(file.type)) {
        return false; // Invalid file type
      }
      if (file.size > 1024 * 1024) {
        return false; // File size exceeds 1 MB
      }

      return true;
    }, "Invalid file format or size")
    .optional(),
});
export const snippetSchema = z.object({
  title: z
    .string({ required_error: "Title is required" })
    .min(3, "Title Must be 3 character long"),
});
