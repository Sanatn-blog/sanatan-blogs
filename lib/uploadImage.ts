import { callApi } from "@/lib/callApi";

/** Larger than anything the site shows. */
const MAX_SIDE = 1600;
/** The host refuses request bodies above about 4.5 MB. */
const MAX_BYTES = 4 * 1024 * 1024;

async function shrink(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const { naturalWidth: width, naturalHeight: height } = image;
    const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
    if (scale === 1 && file.size < 1024 * 1024) return file;

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const context = canvas.getContext("2d")!;
    // JPEG has no transparency; without this it turns black.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = "high";
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("Empty image"))),
        "image/jpeg",
        0.9,
      ),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Uploads a picture for an article and gives its address. */
export async function uploadImage(file: File): Promise<string> {
  let image: Blob;
  try {
    image = await shrink(file);
  } catch (error) {
    console.error("Image error:", error);
    throw new Error("This picture could not be read. Try a JPG or PNG file.");
  }
  if (image.size > MAX_BYTES) {
    throw new Error("This picture is too large. Try a smaller one.");
  }
  const form = new FormData();
  form.append("image", image, "image.jpg");
  const { url } = await callApi<{ url: string }>("/api/upload", "POST", form);
  return url;
}
