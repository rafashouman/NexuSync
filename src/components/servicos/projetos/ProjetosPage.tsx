import Link from "next/link";
import { ruaFonts } from "@/components/rua/fonts";
import { ArrowIcon } from "@/components/rua/icons";
import { RuaText } from "@/components/rua/RuaText";
import r from "@/components/rua/rua.module.css";
import { commerceSolutions } from "@/data/commerceSolutions";
import { projects } from "@/data/platform";
import { Cta } from "../parts";
import { RuaStage } from "../stage/RuaStage";
import s from "../servico.module.css";

const quote = "/contato?interest=nao-sei&source=sites#orcamento";

export default function ProjetosPage() {
  return (
    <div className={`${r.rua} ${ruaFonts} ${s.page}`} data-rua-root="">
      <RuaText />

      <section className={`${r.sec} ${s.solid} ${s.story} ${s.projetosHero}`} data-stage-root="" data-step="-1">
        <RuaStage id="projetos" />
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Vitrine de projetos · NexuSync</p>
          <h1>Da nossa rua <span className={r.hi}>para a sua.</span></h1>
          <p className={r.lead} style={{ maxWidth: "62ch" }}>Projetos e demonstrações organizados por tipo de negócio e pelo problema que resolvem. Abra cada um e faça o caminho do seu cliente.</p>
          <ul className={r.cases}>
            {projects.map((project) => (
              <li key={project.brand}>
                <Link href={project.href} className={r.case} data-kind={project.kind}>
                  <small>{project.segment} · {project.solution}</small>
                  <h2 className={r.caseTitle}>{project.brand}</h2>
                  <p>{project.text}</p>
                  <span className={r.caseTag}>{project.status}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className={s.note}>Demonstrações usam marcas fictícias. Projetos de clientes aparecem com autorização e com o estágio real de cada implantação.</p>
        </div>
      </section>

      <section className={`${r.sec} ${s.solid} ${s.alt}`} id="por-solucao">
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Por solução</p>
          <div className={s.split}>
            <h2 data-rua-type="">Encontre o projeto <span className={r.hi} data-hi="">parecido com o seu.</span></h2>
            <p className={r.lead}>Cada solução tem uma demonstração pronta para explorar no celular.</p>
          </div>
          <div className={s.examples}>
            {commerceSolutions.map((solution) => (
              <Link key={solution.id} href={solution.href} className={s.example}>
                <div className={s.exampleTop} aria-hidden="true"><i /><i /><i /><span>{solution.name}</span></div>
                <small>{solution.idealFor}</small>
                <h3>{solution.title}</h3>
                <p>{solution.description}</p>
                <b>Conhecer a solução <ArrowIcon /></b>
              </Link>
            ))}
          </div>
          <aside className={s.cross}>
            <p><b>Quer ver mais?</b> Todas as demonstrações, de cardápios a lojas e sites de serviço, ficam na galeria.</p>
            <Link href="/templates">Abrir a galeria de demonstrações <ArrowIcon /></Link>
          </aside>
        </div>
      </section>

      <section className={`${r.sec} ${s.solid} ${s.final}`}>
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>A próxima fachada pode ser a sua</p>
          <h2 data-rua-type="">Vamos <span className={r.hi} data-hi="">acender seu negócio?</span></h2>
          <p className={`${r.lead} ${s.finalLead}`}>Conte o que você vende. Nós ajudamos você a encontrar a estrutura digital certa para o seu comércio.</p>
          <div className={r.ctas}><Cta href={quote}>Quero meu negócio online</Cta></div>
        </div>
      </section>
    </div>
  );
}
