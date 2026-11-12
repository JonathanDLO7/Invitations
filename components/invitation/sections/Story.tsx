import { SectionHeading } from "../SectionHeading";

type StoryProps = {
  title: string;
  body: string;
};

export function Story({ title, body }: StoryProps) {
  return (
    <section id="historia" className="px-6 py-24 sm:py-28">
      <div className="mx-auto max-w-3xl">
        <SectionHeading eyebrow="Con cariño" title={title} />
        <p className="mt-10 whitespace-pre-line text-center font-display text-xl font-light leading-relaxed text-taupe sm:text-2xl">
          {body}
        </p>
      </div>
    </section>
  );
}
