import Link from "next/link";
import { ruaFonts } from "@/components/rua/fonts";
import { ArrowIcon } from "@/components/rua/icons";
import { RuaText } from "@/components/rua/RuaText";
import r from "@/components/rua/rua.module.css";
import { commerceSolutions } from "@/data/commerceSolutions";
import { gameIdeas, growthResources, managementModules, moduleStatusLabel } from "@/data/platform";
import c from "../lojas/commerce.module.css";
import { RuaStage } from "../stage/RuaStage";
import { Cta, StorySteps, type StoryStep } from "../parts";
import s from "../servico.module.css";

const quote = (interest = "nao-sei") => `/contato?interest=${interest}&source=sites#orcamento`;

const journey: readonly StoryStep[] = [
  { tag: "Vitrine", title: "Um sistema, três soluções.", text: "Catálogo, cardápio e loja virtual usam a mesma base. Muda o jeito de vender, não a tecnologia.", get: commerceSolutions.map((item) => item.title) },
  { tag: "Pedidos", title: "Os pedidos começam a chegar.", text: "Listas de orçamento, pedidos de delivery e compras online chegam organizados.", get: ["Pedido pelo WhatsApp", "Carrinho e checkout conforme escopo"] },
  { tag: "Gestão", title: "O controle do seu negócio, em suas mãos.", text: "Produtos, preços e pedidos num painel só, com novos módulos entrando conforme ficam prontos.", get: managementModules.filter((m) => m.status === "disponivel").map((m) => m.title) },
  { tag: "Crescimento", title: "Da primeira visita ao próximo pedido.", text: "Design, campanhas e experiências interativas levam mais gente até a sua vitrine.", get: growthResources.slice(0, 3).map((g) => g.title) },
];

const notYet = ["emissão fiscal", "PDV", "estoque avançado", "integrações com outros sistemas"];

export default function PlataformaPage() {
  return (
    <div className={`${r.rua} ${ruaFonts} ${s.page} ${c.page}`} data-rua-root="">
      <RuaText />

      <section className={`${s.story} ${c.story}`} data-stage-root="" data-step="-1">
        <RuaStage id="plataforma" />
        <div className={`${r.wrap} ${r.pad} ${s.hero}`}>
          <p className={r.eyebrow}>Plataforma NexuSync</p>
          <h1>Tudo para gerenciar <span className={r.hi}>o seu comércio.</span></h1>
          <p className={r.lead}>A tecnologia por trás de cada vitrine: venda, organize a operação e cresça no digital com uma plataforma própria, sem depender de marketplace.</p>
          <div className={r.ctas}>
            <Cta href={quote()}>Quero meu negócio online</Cta>
            <Cta href="#gestao" line>Ver os módulos</Cta>
          </div>
          <p className={s.scrollHint} aria-hidden="true"><i />Vender, organizar e crescer</p>
        </div>
        <StorySteps steps={journey} label="Como a plataforma acompanha o seu comércio" getLabel="Nesta etapa" />
      </section>

      <section className={`${r.sec} ${s.solid}`} id="gestao">
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Gestão e produtividade</p>
          <div className={s.split}>
            <h2 data-rua-type="">Quem vende também <span className={r.hi} data-hi="">precisa de controle.</span></h2>
            <p className={r.lead}>Os módulos acompanham o estágio real de desenvolvimento. O que está disponível entra na proposta. O que está em desenvolvimento, avisamos quando ficar pronto.</p>
          </div>
          <div className={s.cards}>
            {managementModules.map((module, i) => (
              <article key={module.id} className={`${s.card} ${c.solutionCard}`}>
                <span>0{i + 1} · {moduleStatusLabel[module.status]}</span>
                <h3>{module.title}</h3>
                <p>{module.text}</p>
              </article>
            ))}
          </div>
          <aside className={s.cross}>
            <p><b>Ainda não disponível:</b> {notYet.join(", ")}. Avaliamos cada caso na proposta, conforme desenvolvimento e homologação.</p>
          </aside>
        </div>
      </section>

      <section className={`${r.sec} ${s.solid} ${s.alt}`} id="crescimento">
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Crescimento e engajamento</p>
          <div className={s.split}>
            <h2 data-rua-type="">Não basta estar online. <span className={r.hi} data-hi="">Precisam encontrar você.</span></h2>
            <p className={r.lead}>Design, campanhas e experiências complementam a sua solução NexuSync. Cada ação leva o público até os seus produtos.</p>
          </div>
          <div className={c.addons}>
            {growthResources.map((item) => (
              <article key={item.id}>
                <h3>{item.title}</h3>
                <p><b>{item.text}</b> {item.detail}</p>
              </article>
            ))}
          </div>
          <div className={r.ctas} style={{ marginTop: 28 }}>
            <Cta href={quote("crescimento")}>Quero mais gente na minha vitrine</Cta>
          </div>
        </div>
      </section>

      <section className={`${r.sec} ${s.solid}`} id="gamificacao">
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Gamificação · ideias em desenvolvimento</p>
          <div className={s.split}>
            <h2 data-rua-type="">Dê ao cliente <span className={r.hi} data-hi="">mais um motivo para voltar.</span></h2>
            <p className={r.lead}>Minijogos reaproveitáveis, com a aparência, os produtos, as regras e as recompensas de cada comércio. As campanhas e os benefícios são definidos por você.</p>
          </div>
          <div className={s.examples}>
            {gameIdeas.map((game) => (
              <article key={game.title} className={s.example}>
                <div className={s.exampleTop} aria-hidden="true"><i /><i /><i /><span>conceito</span></div>
                <small>{game.for}</small>
                <h3>{game.title}</h3>
                <p>{game.text}</p>
              </article>
            ))}
          </div>
          <aside className={s.cross}>
            <p><b>Acenda a Rua.</b> A experiência da nossa página inicial mostra o que dá para fazer com interação e narrativa.</p>
            <Link href="/">Ver a Rua Acesa <ArrowIcon /></Link>
          </aside>
        </div>
      </section>

      <section className={`${r.sec} ${s.solid} ${s.alt}`} id="apps">
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Aplicativos NexuSync</p>
          <div className={s.split}>
            <h2 data-rua-type="">Ferramentas para <span className={r.hi} data-hi="">vender, organizar ou crescer.</span></h2>
            <p className={r.lead}>Produtos independentes que conversam com a sua vitrine.</p>
          </div>
          <div className={s.examples}>
            <Link href="/visionsync" className={s.example}>
              <div className={s.exampleTop} aria-hidden="true"><i /><i /><i /><span>VisionSync</span></div>
              <small>Relacionamento</small><h3>WhatsApp e CRM</h3>
              <p>Atendimento, contatos e automações para não perder quem chamou.</p>
              <b>Conhecer o VisionSync <ArrowIcon /></b>
            </Link>
            <Link href="/arcsync" className={s.example}>
              <div className={s.exampleTop} aria-hidden="true"><i /><i /><i /><span>ArcSync</span></div>
              <small>Redes sociais</small><h3>Publicações organizadas</h3>
              <p>Produtividade e presença nas redes sociais do seu comércio.</p>
              <b>Conhecer o ArcSync <ArrowIcon /></b>
            </Link>
            <Link href="/apps" className={s.example}>
              <div className={s.exampleTop} aria-hidden="true"><i /><i /><i /><span>Apps</span></div>
              <small>Todos os aplicativos</small><h3>Sistemas e automações</h3>
              <p>Agendamentos, pedidos e tarefas organizados para a rotina do seu negócio.</p>
              <b>Ver os aplicativos <ArrowIcon /></b>
            </Link>
          </div>
        </div>
      </section>

      <section className={`${r.sec} ${s.solid} ${s.final}`}>
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Toda loja merece estar acesa</p>
          <h2 data-rua-type="">O controle do seu negócio, <span className={r.hi} data-hi="">em suas mãos.</span></h2>
          <p className={`${r.lead} ${s.finalLead}`}>Conte como você vende hoje. Indicamos a solução e os módulos certos para o seu momento.</p>
          <div className={r.ctas}><Cta href={quote()}>Quero meu negócio online</Cta><Cta href="/solucoes" line>Ver as soluções</Cta></div>
        </div>
      </section>
    </div>
  );
}
