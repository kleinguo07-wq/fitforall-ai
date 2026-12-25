const genders: Record<string, string> = { M: "男", F: "女" };
export const genderText = (gender?: string) => genders[gender ?? ""];
