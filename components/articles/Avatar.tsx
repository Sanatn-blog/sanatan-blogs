import Image from "next/image";

interface AvatarProps {
  name: string;
  src?: string | null;
  size: number;
}

/** Decorative: always place it next to the person's name. */
export default function Avatar({ name, src, size }: AvatarProps) {
  const style = { width: size, height: size };
  return src ? (
    <Image
      src={src}
      alt=""
      width={size}
      height={size}
      unoptimized={!src.includes("//res.cloudinary.com/")}
      style={style}
      className="shrink-0 rounded-full bg-orange-50 object-cover"
    />
  ) : (
    <span
      aria-hidden
      style={{ ...style, fontSize: size * 0.42 }}
      className="flex shrink-0 items-center justify-center rounded-full bg-[#4a1206] font-semibold text-amber-200"
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
