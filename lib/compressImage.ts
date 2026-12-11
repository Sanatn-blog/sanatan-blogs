import sharp from 'sharp';

/** Every stored article picture stays below this, to save Cloudinary quota. */
export const MAX_IMAGE_BYTES = 400 * 1000;

/** Tried in order: quality drops first, then the picture gets smaller. */
const SIDES = [1600, 1280, 1024, 800, 640];
const QUALITIES = [85, 78, 70, 62];

/** Converts a picture to a JPEG smaller than MAX_IMAGE_BYTES. */
export async function compressImage(input: Buffer): Promise<Buffer> {
  for (const side of SIDES) {
    const resized = sharp(input)
      .rotate() // Apply the camera's orientation, which the JPEG will not carry.
      .resize(side, side, { fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#fff' }); // JPEG has no transparency.

    for (const quality of QUALITIES) {
      const output = await resized.clone().jpeg({ quality, mozjpeg: true }).toBuffer();
      if (output.length < MAX_IMAGE_BYTES) return output;
    }
  }
  throw new Error('Image could not be compressed below the size limit');
}
