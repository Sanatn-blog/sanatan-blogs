import NotFoundMessage from "@/components/articles/NotFoundMessage";

export default function AuthorNotFound() {
  return (
    <NotFoundMessage
      title="This author is not available"
      link={{ href: "/authors", label: "See all authors" }}
    >
      The account may have been closed, or the link may be wrong.
    </NotFoundMessage>
  );
}
