import WriteLink from "./WriteLink";

const steps = [
  {
    title: "Create an account",
    text: "Sign up with your name and email address.",
  },
  {
    title: "Verify your email",
    text: "Enter the 6-digit code we send to your inbox.",
  },
  {
    title: "Write and publish",
    text: "Add a cover image, pick a category and share your article in Hindi or English.",
  },
];

/** Needs `tiro.variable` on an ancestor for the display face. */
export default function WriteSection() {
  return (
    <section
      aria-labelledby="write-heading"
      className="bg-[#4a1206] text-orange-50"
    >
      <div
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-12 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24"
      >
        <figure className="lg:self-center">
          <blockquote
            lang="sa"
            className="text-balance font-display text-4xl leading-normal text-amber-300 sm:text-5xl sm:leading-normal"
          >
            आ नो भद्राः क्रतवो यन्तु विश्वतः
          </blockquote>
          <figcaption className="mt-4 max-w-md text-lg text-orange-100">
            Let noble thoughts come to us from every side.
            <span className="mt-1 block text-base text-orange-200">
              Rigveda 1.89.1
            </span>
          </figcaption>
        </figure>

        <div>
          <h2
            id="write-heading"
            className="font-display text-3xl text-white sm:text-4xl"
          >
            Write for Sanatan Blogs
          </h2>
          <ol className="mt-6 divide-y divide-white/15 border-y border-white/15">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-5 py-4">
                <span
                  aria-hidden
                  className="w-5 shrink-0 font-display text-2xl leading-7 text-amber-300"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-semibold leading-7 text-white">
                    {step.title}
                  </h3>
                  <p className="text-orange-100">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <WriteLink
            memberLabel="Write an article"
            guestLabel="Create an account"
            className="mt-8 inline-flex min-h-12 items-center rounded-lg bg-white px-6 font-semibold text-[#4a1206] transition-colors hover:bg-orange-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          />
        </div>
      </div>
    </section>
  );
}
