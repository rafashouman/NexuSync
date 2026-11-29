import Link from "next/link";
import { ruaFonts } from "@/components/rua/fonts";
import { ArrowIcon } from "@/components/rua/icons";
import { RuaText } from "@/components/rua/RuaText";
import r from "@/components/rua/rua.module.css";
import { appFaqs } from "@/data/appFaqs";
import { appPlans } from "@/data/appPlans";
import { Cta, StorySteps, type StoryStep } from "../parts";
import { PlansRua } from "../PlansRua";
import s from "../servico.module.css";
import { AppsDirectory } from "./AppsDirectory";
import { RotinaWorld } from "./RotinaWorld";

const quote = `/contato?interest=automacoes&source=apps#orcamento`;
const cheapest = [...appPlans].sort((a, b) => parseFloat(a.price.replace(".", "").replace(",", ".")) - parseFloat(b.price.replace(".", "").replace(",", ".")))[0];

/** The four steps of the scene. "Nos planos" lines are copied from appPlans.ts features. */
const routine: readonly StoryStep[] = [
  {
    tag: "Agenda",
    title: "O cliente marca sozinho",
    text: "Serviço, data e horário escolhidos pelo cliente. Sua equipe confirma no painel, sem caçar recado no WhatsApp.",
    get: ["Fluxo de agendamento online passo a passo", "Visualização e aprovação das solicitações recebidas"],
    note: "No plano básico, a empresa confirma cada solicitação. Notificações automáticas dependem do escopo.",
  },
  {
    tag: "Painel",
    title: "O que está pendente, num lugar só",
    text: "Pedidos, clientes, estoque e tarefas em um painel com login. Filtros e indicadores mostram o que precisa de atenção agora.",
    get: ["Painel administrativo privado com login seguro", "Busca instantânea, filtros por status e indicadores"],
  },
  {
    tag: "Campanha",
    title: "Mais um motivo para voltar",
    text: "Roletas, quizzes e minijogos no navegador para divulgar uma oferta e trazer o cliente de volta à sua vitrine.",
    get: ["Roletas de descontos, quizzes ou desafios de memória", "Botão de resgate de prêmio direto no WhatsApp"],
  },
  {
    tag: "Equipe",
    title: "Funciona no balcão e na rua",
    text: "Publicamos e orientamos quem vai usar. No celular, no tablet ou no computador.",
    get: ["Interface 100% responsiva (Celular, Tablet e PC)", "Configuração inicial, publicação e treinamento"],
  },
];

const solutions = [
  ["Agenda online", "Horários organizados para salões, clínicas e serviços. Sua empresa confirma cada solicitação; avisos automáticos dependem do escopo.", "/chronos", "Experimentar a agenda"],
  ["Insights do comércio", "Mês a mês, dia mais forte, horário de pico, produtos parados e o que vende junto, a partir dos seus pedidos.", "/pulsemetrics", "Explorar os Insights"],
  ["Campanhas e gamificação", "Roletas, quizzes e minijogos para cupons, promoções e fidelização, rodando no navegador do cliente.", "/pulsespin", "Testar uma experiência"],
] as const;

const products = [
  ["VisionSync", "Relacionamento", "WhatsApp e CRM", "Atendimento, contatos e automações para não perder quem chamou e voltar a falar com quem já comprou.", "/visionsync"],
  ["ArcSync", "Redes sociais", "Publicações organizadas", "Calendário, aprovação e publicação para manter o Instagram do comércio em dia.", "/arcsync"],
] as const;

const steps = [
  ["Entendemos sua rotina", "Começamos pela tarefa que toma seu tempo e pelo que sua equipe precisa resolver."],
  ["Definimos o fluxo", "Combinamos as funções, as integrações previstas e o que cada pessoa poderá acessar."],
  ["Criamos e testamos", "Apresentamos a solução para revisar o uso e realizar os ajustes contratados."],
  ["Publicamos e orientamos", "Configuramos a publicação e orientamos sua equipe sobre o fluxo entregue."],
] as const;

export default function AppsPage() {
  return (
    <div className={`${r.rua} ${ruaFonts} ${s.page}`} data-rua-root="">
      <RuaText />

      {/* hero + a rotina: loose notes become an agenda, a dashboard and a campaign on a giant phone */}
      <section className={s.story} data-stage-root="" data-step="-1">
        <RotinaWorld />
        <div className={`${r.wrap} ${r.pad} ${s.hero}`}>
          <p className={r.eyebrow}>Aplicativos NexuSync</p>
          <h1>
            Menos recado solto. <span className={r.hi}>Mais tempo para vender.</span>
          </h1>
          <p className={r.lead}>
            Agenda, atendimento, gestão e campanhas em ferramentas próprias, ligadas à sua vitrine. Sua equipe usa no dia a dia, sem planilha paralela nem caderno de recados. Projetos a partir de R$ {cheapest.price}.
          </p>
          <div className={r.ctas}>
            <Cta href={quote}>Quero organizar minha rotina</Cta>
            <Cta href="#todos-os-aplicativos" line>Experimentar os aplicativos</Cta>
          </div>
          <p className={s.scrollHint} aria-hidden="true"><i />Role para ver a rotina se organizar</p>
        </div>
        <StorySteps steps={routine} label="Como uma aplicação organiza a rotina" />
      </section>

      <section className={`${r.sec} ${s.solid}`} id="objetivo">
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Antes de criar um aplicativo</p>
          <div className={s.split}>
            <h2 data-rua-type="">Isso ajuda você a <span className={r.hi} data-hi="">vender, organizar ou crescer?</span></h2>
            <p className={r.lead} data-rua-words="">Se a resposta for sim, vale construir. Se não, um módulo do painel resolve. Assim você não paga por uma ferramenta que ninguém vai usar.</p>
          </div>
        </div>
      </section>

      <section className={`${r.sec} ${s.solid} ${s.alt}`} id="produtos">
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Produtos NexuSync</p>
          <div className={s.split}>
            <h2 data-rua-type="">Prontos para usar <span className={r.hi} data-hi="">no seu comércio.</span></h2>
            <p className={r.lead}>Aplicativos independentes que conversam com o seu catálogo, cardápio ou loja virtual.</p>
          </div>
          <div className={s.examples}>
            {products.map(([name, tag, title, text, href]) => (
              <Link key={name} href={href} className={s.example}>
                <div className={s.exampleTop} aria-hidden="true"><i /><i /><i /><span>{name}</span></div>
                <small>{tag}</small>
                <h3>{title}</h3>
                <p>{text}</p>
                <b>Conhecer o {name} <ArrowIcon /></b>
              </Link>
            ))}
            <Link href="/plataforma#gestao" className={s.example}>
              <div className={s.exampleTop} aria-hidden="true"><i /><i /><i /><span>Plataforma</span></div>
              <small>Gestão</small>
              <h3>Estoque e resultados</h3>
              <p>Módulos do painel da sua vitrine: saldo por produto, alertas de reposição e o desempenho das vendas.</p>
              <b>Conhecer os módulos <ArrowIcon /></b>
            </Link>
          </div>
        </div>
      </section>

      <section className={`${r.sec} ${s.solid}`} id="solucoes">
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Sob medida para a sua rotina</p>
          <h2 data-rua-type="">Da agenda <span className={r.hi} data-hi="">à campanha.</span></h2>
          <div className={s.formats} data-rua-stagger="">
            {solutions.map(([title, text, href, label], i) => (
              <Link key={title} className={s.format} href={href}>
                <span className={s.formatN}>0{i + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p className={s.formatSub}>{label}</p>
                  <p>{text}</p>
                </div>
                <em aria-hidden="true"><ArrowIcon /></em>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className={`${r.sec} ${s.solid} ${s.alt}`} id="todos-os-aplicativos">
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Experimente antes de imaginar o seu</p>
          <div className={s.split}>
            <h2 data-rua-type="">Abra, teste <span className={r.hi} data-hi="">e imagine o seu.</span></h2>
            <p className={r.lead}>Todos os aplicativos e demonstrações num só lugar. Explore o fluxo e mande a referência do que mais combina com o seu negócio.</p>
          </div>
          <AppsDirectory />
        </div>
      </section>

      <section className={`${r.sec} ${s.solid}`} id="processo">
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Do primeiro contato à entrega</p>
          <h2 data-rua-type="">Uma direção clara. <span className={r.hi} data-hi="">Em cada etapa.</span></h2>
          <ol className={s.steps} data-rua-stagger="">
            {steps.map(([title, text], i) => (
              <li key={title}>
                <span>0{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`${r.sec} ${s.solid} ${s.alt}`} id="aplicacoes">
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Escopo claro. Entregas definidas.</p>
          <div className={s.split}>
            <h2 data-rua-type="">O tamanho certo <span className={r.hi} data-hi="">para o seu próximo passo.</span></h2>
            <p className={r.lead}>Funções, acessos e integrações definidos conforme a tarefa que o seu negócio precisa resolver.</p>
          </div>
          <PlansRua kind="apps" />
        </div>
      </section>

      <section className={`${r.sec} ${s.solid}`} id="faq">
        <div className={`${r.wrap} ${r.pad} ${s.faqGrid}`}>
          <div>
            <p className={r.eyebrow}>Antes de começar</p>
            <h2 data-rua-type="">Sem surpresas. <span className={r.hi} data-hi="">Com escopo.</span></h2>
            <p className={r.lead}>A proposta descreve as funções, as integrações e o que cada pessoa poderá acessar.</p>
          </div>
          <div className={r.faq}>
            {appFaqs.map(({ q, a }) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className={`${r.sec} ${s.solid} ${s.final}`}>
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Toda loja merece estar acesa</p>
          <h2 data-rua-type="">Vamos organizar <span className={r.hi} data-hi="">sua rotina?</span></h2>
          <p className={`${r.lead} ${s.finalLead}`}>Conte qual tarefa toma seu tempo hoje. Indicamos se ela pede um aplicativo, um módulo do painel ou só um ajuste no processo.</p>
          <div className={r.ctas}>
            <Cta href={quote}>Quero organizar minha rotina</Cta>
            <Cta href="/solucoes" line>Conhecer as soluções para o comércio</Cta>
          </div>
        </div>
      </section>
    </div>
  );
}
