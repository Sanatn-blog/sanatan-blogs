interface FollowButtonProps {
  name: string;
  following: boolean;
  busy: boolean;
  onClick: () => void;
}

export default function FollowButton({
  name,
  following,
  busy,
  onClick,
}: FollowButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      aria-pressed={following}
      aria-label={`Follow ${name}`}
      className={`min-h-11 rounded-lg px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 disabled:opacity-60 ${
        following
          ? "border border-gray-300 text-gray-800 hover:bg-gray-100"
          : "bg-orange-700 text-white hover:bg-orange-800"
      }`}
    >
      {following ? "Following" : "Follow"}
    </button>
  );
}
