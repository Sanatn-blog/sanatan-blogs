"use client";

import { useEffect, useRef, useState } from "react";
import ReactCrop, {
  centerCrop,
  makeAspectCrop,
  type PercentCrop,
} from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

/** Plenty for an avatar, and far below the upload limit. */
const MAX_SIZE = 800;

interface ImageCropperProps {
  file: File;
  onDone: (photo: Blob) => void;
  onCancel: () => void;
  onError: (message: string) => void;
}

const toBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Empty image"))),
      "image/jpeg",
      0.9,
    ),
  );

/** A dialog to pick the square part of an image to use as a photo. */
export default function ImageCropper({
  file,
  onDone,
  onCancel,
  onError,
}: ImageCropperProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [source, setSource] = useState<Blob>(file);
  const [url, setUrl] = useState<string>();
  const [crop, setCrop] = useState<PercentCrop>();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  useEffect(() => {
    const url = URL.createObjectURL(source);
    setUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [source]);

  const draw = async (
    width: number,
    height: number,
    paint: (context: CanvasRenderingContext2D, image: HTMLImageElement) => void,
  ) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    const image = imageRef.current;
    if (!context || !image) throw new Error("Cannot draw");
    // JPEG has no transparency; without this it turns black.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
    context.imageSmoothingQuality = "high";
    paint(context, image);
    return toBlob(canvas);
  };

  const failed = (error: unknown) => {
    console.error("Image crop error:", error);
    onError("This photo could not be read. Try another one.");
  };

  const rotate = () => {
    const image = imageRef.current;
    if (!image) return;
    const { naturalWidth: w, naturalHeight: h } = image;
    // Turns the image itself, so the crop matches what is on screen.
    draw(h, w, (context) => {
      context.translate(h, 0);
      context.rotate(Math.PI / 2);
      context.drawImage(image, 0, 0);
    }).then(setSource, failed);
  };

  const apply = () => {
    const image = imageRef.current;
    if (!image || !crop) return;
    const { naturalWidth: w, naturalHeight: h } = image;
    const side = (crop.width / 100) * w;
    const size = Math.min(MAX_SIZE, Math.round(side));
    draw(size, size, (context) =>
      context.drawImage(
        image,
        (crop.x / 100) * w,
        (crop.y / 100) * h,
        side,
        (crop.height / 100) * h,
        0,
        0,
        size,
        size,
      ),
    ).then(onDone, failed);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="crop-title"
      onCancel={(event) => {
        // Escape; let the parent take the dialog away.
        event.preventDefault();
        onCancel();
      }}
      className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-xl bg-white p-5 shadow-xl backdrop:bg-black/60 sm:p-6"
    >
      <h2 id="crop-title" className="font-display text-2xl text-gray-900">
        Crop your photo
      </h2>
      <p className="mt-1 text-sm text-gray-600">
        Drag the circle to move it, or its corners to resize it.
      </p>
      <div className="mt-4 flex justify-center">
        {url && (
          <ReactCrop
            crop={crop}
            onChange={(_, percent) => setCrop(percent)}
            aspect={1}
            minWidth={40}
            keepSelection
            circularCrop
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={imageRef}
              src={url}
              alt="The photo you chose"
              onError={() => failed("unreadable file")}
              onLoad={(event) => {
                const { width, height } = event.currentTarget;
                setCrop(
                  centerCrop(
                    makeAspectCrop(
                      width < height
                        ? { unit: "%", width: 90 }
                        : { unit: "%", height: 90 },
                      1,
                      width,
                      height,
                    ),
                    width,
                    height,
                  ),
                );
              }}
              className="max-h-[55vh]"
            />
          </ReactCrop>
        )}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          onClick={apply}
          disabled={!crop}
          className="min-h-11 rounded-lg bg-orange-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 disabled:opacity-60"
        >
          Use this photo
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 text-sm font-medium text-gray-600 underline-offset-4 hover:text-gray-900 hover:underline"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={rotate}
          className="ml-auto min-h-11 text-sm font-medium text-gray-600 underline-offset-4 hover:text-gray-900 hover:underline"
        >
          Rotate
        </button>
      </div>
    </dialog>
  );
}
