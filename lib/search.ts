/** A MongoDB filter for fields that contain this text, as typed. */
export const contains = (text: string) => ({
  $regex: text.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  $options: "i",
});
