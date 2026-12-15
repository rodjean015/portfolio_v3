import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/app/components/JsonLd";
import { formatDate, getPostBySlug, getPublishedPosts, toParagraphs } from "@/app/lib/supabase";
import { site } from "@/app/data/site";

// Prerender every published post. Cache Components needs at least one entry, so an
// empty blog gets a placeholder that resolves to the 404 page.
export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post not found" };

  const description = post.excerpt ?? toParagraphs(post.content)[0]?.slice(0, 160);
  const url = `/blog/${post.slug}`;
  return {
    title: post.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      siteName: site.name,
      locale: "en_US",
      url,
      title: post.title,
      description,
      publishedTime: post.created_at,
      modifiedTime: post.updated_at,
      authors: [site.name],
      ...(post.cover_image && { images: [{ url: post.cover_image, alt: post.title }] }),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      ...(post.cover_image && { images: [post.cover_image] }),
    },
  };
}

function readingMinutes(text: string) {
  return Math.max(1, Math.round(text.trim().split(/\s+/).length / 200));
}

// The shell (back link, layout) is shared by every post link, so client navigations are
// instant; the post itself streams in. params is read inside the Suspense boundary.
export default function PostPage({ params }: PageProps<"/blog/[slug]">) {
  return (
    <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
      <div className="mx-auto w-full max-w-3xl px-6 pt-12 sm:pt-16">
        <Link
          href="/blog"
          className="group inline-flex items-center gap-2 rounded-full text-sm text-zinc-600 outline-none transition-colors hover:text-[var(--foreground)] focus-visible:ring-2 focus-visible:ring-emerald-400/60 dark:text-zinc-400"
        >
          <span aria-hidden className="transition-transform duration-300 group-hover:-translate-x-1">←</span>
          All posts
        </Link>
      </div>
      <Suspense fallback={<PostSkeleton />}>
        <PostArticle params={params} />
      </Suspense>
    </main>
  );
}

/** Placeholder with the same rhythm as the article, so nothing jumps when it arrives. */
function PostSkeleton() {
  const bar = "rounded-full bg-black/[.06] dark:bg-white/[.08]";
  return (
    <div aria-hidden className="mx-auto w-full max-w-3xl animate-pulse px-6 pb-20">
      <div className={`mt-10 h-3 w-40 ${bar}`} />
      <div className={`mt-5 h-10 w-11/12 ${bar}`} />
      <div className={`mt-3 h-10 w-2/3 ${bar}`} />
      <div className="mt-10 aspect-[16/9] rounded-3xl bg-black/[.06] dark:bg-white/[.08]" />
      <div className="mt-12 space-y-4">
        {[100, 95, 88, 97, 70].map((w, i) => (
          <div key={i} className={`h-4 ${bar}`} style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  );
}

async function PostArticle({ params }: { params: PageProps<"/blog/[slug]">["params"] }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const paragraphs = toParagraphs(post.content);
  const more = (await getPublishedPosts()).filter((p) => p.slug !== post.slug).slice(0, 2);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt ?? undefined,
    image: post.cover_image ?? undefined,
    datePublished: post.created_at,
    dateModified: post.updated_at,
    url: `${site.url}/blog/${post.slug}`,
    mainEntityOfPage: `${site.url}/blog/${post.slug}`,
    author: { "@type": "Person", "@id": `${site.url}/#person`, name: site.name, url: site.url },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <article className="mx-auto w-full max-w-3xl px-6 pb-20">
        <p className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-zinc-600 dark:text-zinc-400">
          <time dateTime={post.created_at}>{formatDate(post.created_at)}</time>
          <span aria-hidden>·</span>
          <span>{readingMinutes(post.content)} min read</span>
        </p>
        <h1 className="mt-4 text-4xl font-semibold leading-[1.06] tracking-[-0.035em] text-[var(--foreground)] sm:text-5xl [text-wrap:balance]">
          {post.title}
        </h1>
        {post.excerpt && (
          <p className="mt-6 text-lg leading-8 text-zinc-600 dark:text-zinc-400">{post.excerpt}</p>
        )}

        {post.cover_image && (
          <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-3xl border border-black/[.08] bg-zinc-100 dark:border-white/[.08] dark:bg-zinc-900">
            <Image
              src={post.cover_image}
              alt=""
              fill
              preload
              sizes="(min-width: 768px) 720px, 100vw"
              className="object-cover"
            />
          </div>
        )}

        <div className="mt-12 space-y-6 text-[1.0625rem] leading-8 text-zinc-700 dark:text-zinc-300">
          {paragraphs.map((p, i) => (
            <p key={i} className="whitespace-pre-line">
              {p}
            </p>
          ))}
        </div>

        {/* Author */}
        <div className="mt-16 flex flex-col gap-5 rounded-3xl border border-black/[.08] p-6 sm:flex-row sm:items-center sm:justify-between dark:border-white/[.08]">
          <div className="flex items-center gap-4">
            <Image
              src="/profile-pic.png"
              alt=""
              width={48}
              height={48}
              className="h-12 w-12 rounded-full bg-zinc-100 object-cover object-top"
            />
            <div>
              <p className="font-semibold text-[var(--foreground)]">{site.name}</p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{site.role}</p>
            </div>
          </div>
          <Link
            href="/#contact"
            className="inline-flex items-center justify-center rounded-full bg-[var(--foreground)] px-5 py-2.5 text-sm font-medium text-[var(--background)] outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2"
          >
            Work with me
          </Link>
        </div>
      </article>

      {more.length > 0 && (
        <section aria-labelledby="more-posts" className="mx-auto w-full max-w-3xl px-6 pb-24 sm:pb-32">
          <h2 id="more-posts" className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-400">
            More posts
          </h2>
          <ul className="mt-6 divide-y divide-black/[.08] border-y border-black/[.08] dark:divide-white/[.08] dark:border-white/[.08]">
            {more.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/blog/${p.slug}`}
                  className="group flex items-baseline justify-between gap-6 py-5 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
                >
                  <span className="text-lg font-semibold tracking-tight text-[var(--foreground)] transition-colors group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                    {p.title}
                  </span>
                  <time dateTime={p.created_at} className="shrink-0 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                    {formatDate(p.created_at)}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
