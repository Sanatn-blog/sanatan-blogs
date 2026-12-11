import NotFoundMessage from "@/components/articles/NotFoundMessage";

export default function ArticleNotFound() {
  return (
    <NotFoundMessage
      title="This article is not available"
      link={{ href: "/blogs", label: "See all articles" }}
    >
      It may have been removed or unpublished, or the link may be wrong.
    </NotFoundMessage>
  );
}
