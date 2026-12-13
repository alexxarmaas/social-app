import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import { editorialArticles } from "@/app/lib/editorial";
import { getPublishedEditorialArticle } from "@/app/lib/editorial-store";
import { buildPremiumMetadata, metadataBase } from "@/app/lib/seo";
import { serializeJsonLd } from "@/app/lib/json-ld";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return editorialArticles.map(({slug}) => ({slug})); }
export const dynamicParams = true;
export const revalidate = 60;
export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {slug} = await params; const article = await getPublishedEditorialArticle(slug);
  if (!article) return { title: "Artículo no encontrado", robots: {index:false,follow:true} };
  return buildPremiumMetadata({title: article.seoTitle||article.title,description:article.seoDescription||article.description,path:"/revista/"+article.slug,image:article.coverUrl,type:"article"});
}
export default async function ArticlePage({params}:Props) {
  const {slug} = await params; const article = await getPublishedEditorialArticle(slug); if (!article) notFound();
  const url = new URL("/revista/"+article.slug, metadataBase).toString();
  const breadcrumbs = ["Inicio","Revista",article.title].map((name,i)=>({"@type":"ListItem",position:i+1,name,item:[metadataBase.toString(),new URL("/revista",metadataBase).toString(),url][i]}));
  const data = {"@context":"https://schema.org","@graph":[{"@type":"Article",headline:article.title,description:article.description,...(article.coverUrl?{image:[article.coverUrl]}:{}),...(article.publishedAt?{datePublished:article.publishedAt}:{}),...(article.updatedAt?{dateModified:article.updatedAt}:{}),inLanguage:"es",mainEntityOfPage:url,author:{"@type":"Organization",name:"Tramassso",url:metadataBase.toString()},publisher:{"@type":"Organization",name:"Tramassso",url:metadataBase.toString()}},{"@type":"BreadcrumbList",itemListElement:breadcrumbs}]};
  return <main className="mx-auto max-w-4xl px-5 py-12 sm:py-16"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(data)}} />
    <nav aria-label="Ruta de navegación" className="mb-8 flex flex-wrap gap-2 text-sm text-zinc-400"><Link href="/">Inicio</Link><span aria-hidden="true">/</span><Link href="/revista">Revista</Link><span aria-hidden="true">/</span><span>{article.category}</span></nav>
    <article><p className="trm-kicker">{article.category} / Guía Tramassso</p><h1 className="mt-4 uppercase text-white">{article.title}</h1><p className="mt-6 text-lg leading-8 text-zinc-300">{article.description}</p>{article.coverUrl?<div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl"><Image src={article.coverUrl} alt={article.coverAlt||article.title} fill priority sizes="(max-width: 896px) 100vw, 896px" className="object-cover"/></div>:null}{article.publishedAt?<time dateTime={article.publishedAt} className="mt-4 block text-sm text-zinc-400">{new Intl.DateTimeFormat("es-ES",{dateStyle:"long",timeZone:"Atlantic/Canary"}).format(new Date(article.publishedAt))}</time>:null}<div className="mt-10 space-y-8">{article.sections.map(section=><section key={section.heading}><h2 className="font-sans text-2xl font-black uppercase text-white">{section.heading}</h2><p className="mt-3 whitespace-pre-line leading-8 text-zinc-300">{section.body}</p></section>)}</div></article>
    <aside className="trm-surface mt-12 p-6"><h2 className="font-sans text-xl font-black uppercase">Sigue explorando</h2><div className="mt-4 flex flex-wrap gap-3">{article.related.map(link=><Link className="trm-action-secondary" key={link.href} href={link.href}>{link.label}</Link>)}</div></aside><Link href="/revista" className="mt-8 inline-block text-sm font-bold text-orange-400">← Volver a la revista</Link>
  </main>;
}
