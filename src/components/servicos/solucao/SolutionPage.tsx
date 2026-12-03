import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { ruaFonts } from "@/components/rua/fonts";
import { ArrowIcon } from "@/components/rua/icons";
import { RuaText } from "@/components/rua/RuaText";
import r from "@/components/rua/rua.module.css";
import { COMMERCE_PATH } from "@/data/commercialRoutes";
import { commerceSolutions, type CommerceSolution } from "@/data/commerceSolutions";
import { platformLinks } from "@/data/platform";
import { breadcrumbs, serviceSchema } from "@/lib/seo";
import { nexuSyncMetadata } from "@/lib/site-metadata";
import c from "../lojas/commerce.module.css";
import { Cta } from "../parts";
import { ShopfrontHero } from "./ShopfrontHero";
import { HeroPhone, SolutionStory } from "./StoryPhone";
import st from "./story.module.css";
import s from "../servico.module.css";

type SolutionId = CommerceSolution["id"];
const byId = (id: SolutionId) => commerceSolutions.find((item) => item.id === id)!;
const quote = (interest: string) => `/contato?interest=${interest}&source=sites#orcamento`;

export function solutionMetadata(id: SolutionId) {
  const solution = byId(id);
  return nexuSyncMetadata({ title: solution.metaTitle, description: solution.metaDescription, path: solution.href });
}

/** Shared template of the three product pages: same structure and 3D stage, a different story per segment. */
export function SolutionPage({ id }: { id: SolutionId }) {
  const solution = byId(id);
  const others = commerceSolutions.filter((item) => item.id !== id);

  return (
    <>
      <JsonLd data={serviceSchema({ name: solution.title, path: solution.href, serviceType: solution.title, description: solution.metaDescription })} />
      <JsonLd data={breadcrumbs(["Soluções", COMMERCE_PATH], [solution.title, solution.href])} />
      <div className={`${r.rua} ${ruaFonts} ${s.page} ${c.page}`} data-rua-root="">
        <RuaText />

        <section className={`${s.solid} ${st.heroSection}`}>
          <ShopfrontHero kind={solution.id} />
          <div className={`${r.wrap} ${r.pad} ${st.heroGrid}`}>
            <div>
              <p className={r.eyebrow}>{solution.title} · NexuSync</p>
              <h1>{solution.headline} <span className={r.hi}>{solution.headlineHi}</span></h1>
              <p className={r.lead}>{solution.lead}</p>
              <div className={r.ctas}>
                <Cta href={quote(solution.interest)}>{solution.cta}</Cta>
                <Cta href={solution.demoHref} line>Experimentar a demonstração</Cta>
              </div>
              <p className={s.scrollHint} aria-hidden="true"><i />{solution.storyTitle}</p>
            </div>
            <HeroPhone kind={solution.id} />
          </div>
        </section>

        <div className={s.solid}>
          <SolutionStory kind={solution.id} moments={solution.story} title={solution.storyTitle} />
        </div>

        <section className={`${r.sec} ${s.solid}`} id="recursos">
          <div className={`${r.wrap} ${r.pad}`}>
            <p className={r.eyebrow}>{solution.audience}</p>
            <div className={s.split}>
              <h2 data-rua-type="">O que vem <span className={r.hi} data-hi="">na sua solução.</span></h2>
              <p className={r.lead}>{solution.description}</p>
            </div>
            <div className={c.addons}>
              {solution.highlights.map(([title, text]) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}
            </div>
            <ul className={s.get} style={{ marginTop: 28 }}>{solution.items.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        </section>

        <section className={`${r.sec} ${s.solid} ${s.alt}`} id="demonstracao">
          <div className={`${r.wrap} ${r.pad}`}>
            <p className={r.eyebrow}>Experimente antes de conversar</p>
            <div className={s.split}>
              <h2 data-rua-type="">Faça o caminho <span className={r.hi} data-hi="">do seu cliente.</span></h2>
              <p className={r.lead}>Abra a demonstração no celular ou no computador e veja como seus produtos aparecem para quem vai comprar.</p>
            </div>
            <div className={s.examples}>
              <Link href={solution.demoHref} className={s.example}>
                <div className={s.exampleTop} aria-hidden="true"><i /><i /><i /><span>{solution.name}</span></div>
                <small>{solution.title} · demonstração</small>
                <h3>{solution.demoTitle}</h3>
                <p>{solution.demoDescription}</p>
                <b>Abrir a demonstração <ArrowIcon /></b>
              </Link>
              {others.map((other) => (
                <Link key={other.id} href={other.href} className={s.example}>
                  <div className={s.exampleTop} aria-hidden="true"><i /><i /><i /><span>{other.name}</span></div>
                  <small>Outra solução · {other.idealFor}</small>
                  <h3>{other.title}</h3>
                  <p>{other.description}</p>
                  <b>Conhecer {other.title.toLowerCase()} <ArrowIcon /></b>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className={`${r.sec} ${s.solid}`} id="alem">
          <div className={`${r.wrap} ${r.pad}`}>
            <p className={r.eyebrow}>Por trás da vitrine</p>
            <div className={s.split}>
              <h2 data-rua-type="">Vender, organizar <span className={r.hi} data-hi="">e crescer.</span></h2>
              <p className={r.lead}>A mesma plataforma organiza produtos e pedidos. Design, campanhas e gamificação entram como complementos quando fazem sentido para o seu negócio.</p>
            </div>
            <div className={r.ctas}>
              <Cta href={platformLinks.gestao} line>Gestão e módulos</Cta>
              <Cta href={platformLinks.crescimento} line>Crescimento</Cta>
            </div>
          </div>
        </section>

        <section className={`${r.sec} ${s.solid} ${s.final}`}>
          <div className={`${r.wrap} ${r.pad}`}>
            <p className={r.eyebrow}>A próxima fachada pode ser a sua</p>
            <h2 data-rua-type="">Sua marca. Seu domínio. <span className={r.hi} data-hi="">Seus clientes.</span></h2>
            <p className={`${r.lead} ${s.finalLead}`}>Conte o que você vende. Você recebe escopo, prazo e investimento antes de decidir.</p>
            <div className={r.ctas}><Cta href={quote(solution.interest)}>{solution.cta}</Cta><Cta href={COMMERCE_PATH} line>Comparar soluções</Cta></div>
          </div>
        </section>
      </div>
    </>
  );
}
