import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { formatDate, getPublishedPosts, type PostSummary } from "@/app/lib/supabase";
import { site } from "@/app/data/site";
import BlogMotion from "@/app/components/blog/BlogMotion";

const title = "Blog";
const description = `Notes by ${site.name} on building web and mobile products, the developer journey, and lessons from real projects.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog" },
  openGraph: { type: "website", siteName: site.name, locale: "en_US", url: "/blog", title: `${title} — ${site.name}`, description },
  twitter: { card: "summary_large_image", title: `${title} — ${site.name}`, description },
};

/** Emerald panel over a cover image; BlogMotion sweeps it away. Hidden (scaled to 0) without JS. */
function Curtain() {
  return <div aria-hidden className="bl-curtain absolute inset-0 z-10 origin-right scale-x-0 bg-emerald-400" />;
}

function Cover({ post, sizes, preload }: { post: PostSummary; sizes: string; preload?: boolean }) {
  if (!post.cover_image) {
    return (
      <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-emerald-400/25 via-zinc-100 to-zinc-200 dark:via-zinc-900 dark:to-zinc-950">
        <span className="text-5xl font-semibold tracking-tight text-zinc-500">{post.title[0]}</span>
      </div>
    );
  }
  // The wrapper takes the entrance zoom (BlogMotion); the image keeps its CSS hover zoom.
  return (
    <div className="bl-zoom absolute inset-0">
      <Image
        src={post.cover_image}
        alt=""
        fill
        sizes={sizes}
        preload={preload}
        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
    </div>
  );
}

export default async function BlogPage() {
  const posts = await getPublishedPosts();
  const [featured, ...rest] = posts;

  return (
    <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
      <BlogMotion>
      <section className="mx-auto w-full max-w-6xl px-6 pb-24 pt-14 sm:pb-32 sm:pt-20">
        <p className="bl-fade font-mono text-xs uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-400">
          Blog · {posts.length} {posts.length === 1 ? "post" : "posts"}
        </p>
        <h1 className="bl-heading mt-4 max-w-3xl text-5xl font-semibold leading-[1.03] tracking-[-0.04em] text-[var(--foreground)] sm:text-6xl">
          Notes from <span className="text-zinc-500">the build.</span>
        </h1>
        <p className="bl-fade mt-6 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
          Writing about shipping web and mobile products, the developer journey, and what real projects teach.
        </p>

        {!featured ? (
          <p className="mt-16 rounded-3xl border border-dashed border-black/[.12] p-10 text-center text-zinc-600 dark:border-white/[.14] dark:text-zinc-400">
            No posts yet. Check back soon.
          </p>
        ) : (
          <>
            {/* Latest post, featured */}
            <Link
              href={`/blog/${featured.slug}`}
              className="bl-feature group mt-14 grid overflow-hidden rounded-[2rem] border border-black/[.08] bg-zinc-50/60 outline-none transition-[border-color,box-shadow] duration-300 hover:border-emerald-500/40 hover:shadow-[0_30px_70px_-35px_rgba(16,185,129,0.45)] focus-visible:ring-2 focus-visible:ring-emerald-400/60 lg:grid-cols-[1.15fr_1fr] dark:border-white/[.08] dark:bg-white/[.02]"
            >
              <div className="bl-media relative aspect-[16/10] overflow-hidden bg-zinc-100 lg:aspect-auto lg:min-h-[22rem] dark:bg-zinc-900">
                <Curtain />
                <Cover post={featured} sizes="(min-width: 1024px) 620px, 100vw" preload />
              </div>
              <div className="bl-text flex flex-col p-7 sm:p-10">
                <p className="flex items-center gap-3 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                  <span className="rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-950">
                    Latest
                  </span>
                  <time dateTime={featured.created_at}>{formatDate(featured.created_at)}</time>
                </p>
                <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-[-0.03em] text-[var(--foreground)] sm:text-4xl">
                  {featured.title}
                </h2>
                {featured.excerpt && (
                  <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">{featured.excerpt}</p>
                )}
                <span className="mt-auto inline-flex items-center gap-2 pt-8 text-sm font-medium text-[var(--foreground)]">
                  Read the post
                  <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                </span>
              </div>
            </Link>

            {rest.length > 0 && (
              <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((post) => (
                  <li key={post.id} className="bl-card">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-black/[.08] outline-none transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-[0_24px_50px_-28px_rgba(16,185,129,0.45)] focus-visible:ring-2 focus-visible:ring-emerald-400/60 dark:border-white/[.08]"
                    >
                      <div className="bl-media relative aspect-[16/10] overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                        <Curtain />
                        <Cover post={post} sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" />
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <time dateTime={post.created_at} className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
                          {formatDate(post.created_at)}
                        </time>
                        <h2 className="mt-3 text-xl font-semibold leading-snug tracking-tight text-[var(--foreground)]">
                          {post.title}
                        </h2>
                        {post.excerpt && (
                          <p className="mt-2 line-clamp-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{post.excerpt}</p>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>
      </BlogMotion>
    </main>
  );
}
