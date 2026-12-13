import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { editorialArticles } from "@/app/lib/editorial";
import { buildPremiumMetadata, metadataBase } from "@/app/lib/seo";
import { serializeJsonLd } from "@/app/lib/json-ld";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return editorialArticles.map(({slug}) => ({slug})); }
export const dynamicParams = false;
export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {slug} = await params; const article = editorialArticles.find(item => item.slug === slug);
  if (!article) return { title: "Artículo no encontrado", robots: {index:false,follow:true} };
  return buildPremiumMetadata({title: article.title,description:article.description,path:"/revista/"+article.slug,type:"article"});
}
export default async function ArticlePage({params}:Props) {
  const {slug} = await params; const article = editorialArticles.find(item => item.slug === slug); if (!article) notFound();
  const url = new URL("/revista/"+article.slug, metadataBase).toString();
  const breadcrumbs = ["Inicio","Revista",article.title].map((name,i)=>({"@type":"ListItem",position:i+1,name,item:[metadataBase.toString(),new URL("/revista",metadataBase).toString(),url][i]}));
  const data = {"@context":"https://schema.org","@graph":[{"@type":"Article",headline:article.title,description:article.description,inLanguage:"es",mainEntityOfPage:url,author:{"@type":"Organization",name:"Tramassso",url:metadataBase.toString()},publisher:{"@type":"Organization",name:"Tramassso",url:metadataBase.toString()}},{"@type":"BreadcrumbList",itemListElement:breadcrumbs}]};
  return <main className="mx-auto max-w-4xl px-5 py-12 sm:py-16"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(data)}} />
    <nav aria-label="Ruta de navegación" className="mb-8 flex flex-wrap gap-2 text-sm text-zinc-400"><Link href="/">Inicio</Link><span aria-hidden="true">/</span><Link href="/revista">Revista</Link><span aria-hidden="true">/</span><span>{article.category}</span></nav>
    <article><p className="trm-kicker">{article.category} / Guía Tramassso</p><h1 className="mt-4 uppercase text-white">{article.title}</h1><p className="mt-6 text-lg leading-8 text-zinc-300">{article.description}</p><div className="mt-10 space-y-8">{article.sections.map(section=><section key={section.heading}><h2 className="font-sans text-2xl font-black uppercase text-white">{section.heading}</h2><p className="mt-3 leading-8 text-zinc-300">{section.body}</p></section>)}</div></article>
    <aside className="trm-surface mt-12 p-6"><h2 className="font-sans text-xl font-black uppercase">Sigue explorando</h2><div className="mt-4 flex flex-wrap gap-3">{article.related.map(link=><Link className="trm-action-secondary" key={link.href} href={link.href}>{link.label}</Link>)}</div></aside><Link href="/revista" className="mt-8 inline-block text-sm font-bold text-orange-400">← Volver a la revista</Link>
  </main>;
}
