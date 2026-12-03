import Link from "next/link";
import { ruaFonts } from "@/components/rua/fonts";
import { ArrowIcon } from "@/components/rua/icons";
import { RuaText } from "@/components/rua/RuaText";
import r from "@/components/rua/rua.module.css";
import { commerceAddons, commerceSolutions } from "@/data/commerceSolutions";
import { shopFaqs } from "@/data/shopFaqs";
import { Cta, StorySteps, type StoryStep } from "../parts";
import s from "../servico.module.css";
import c from "./commerce.module.css";
import { RuaStage } from "../stage/RuaStage";

const quote = (interest = "nao-sei") => `/contato?interest=${interest}&source=sites#orcamento`;

const journey: readonly StoryStep[] = [
  {
    tag: "Vitrine", title: "Seus produtos no lugar certo",
    text: "Foto, preço e informações organizados. Seu cliente encontra o que procura e começa a escolher.",
    get: [commerceSolutions[0].items[0], commerceSolutions[1].items[0]],
  },
  {
    tag: "Escolha", title: "Da escolha ao pedido",
    text: "Uma lista de orçamento, um pedido no WhatsApp ou uma compra no carrinho. O caminho acompanha o jeito que você vende.",
    get: [commerceSolutions[0].items[2], commerceSolutions[1].items[2]],
  },
  {
    tag: "Compra", title: "Cada operação tem seu caminho",
    text: "No catálogo e no cardápio, você combina o fechamento pelo WhatsApp. Na loja virtual, pagamento e entrega entram conforme a proposta.",
    get: [commerceSolutions[2].items[2], commerceSolutions[2].items[3]],
    note: "Estoque, integrações e outros módulos são avaliados conforme sua rotina e disponibilidade.",
  },
  {
    tag: "Seu negócio", title: "Sua marca. Sua vitrine.",
    text: "Uma solução própria para seu comércio, com orientação para usar os recursos contratados e manter as informações em dia.",
    get: ["Sua marca em cada tela", "Orientação para usar a solução"],
  },
];

const compare = [
  ["Para quem", "Lojas, ferragens e utilidades", "Lancherias, pizzarias e delivery", "Lojas que querem concluir a compra online"],
  ["Como o cliente compra", "Monta uma lista e pede orçamento", "Escolhe itens e monta o pedido", "Adiciona ao carrinho e segue ao checkout"],
  ["Fechamento", "WhatsApp e negociação direta", "WhatsApp, com o fluxo combinado", "Pagamento e entrega conforme proposta"],
  ["Recursos adicionais", "Busca e integrações conforme necessidade", "Adicionais, combos e operação conforme escopo", "Frete, pagamentos e integrações conforme escopo"],
] as const;

const investment = [
  ["Implantação", "Configuração da solução, aplicação da marca e cadastro inicial. O volume de produtos, os materiais e o prazo são combinados antes de começar."],
  ["Mensalidade", "Continuidade da solução, hospedagem, suporte e atualizações conforme o plano de operação definido na proposta."],
  ["Complementos", "Design, vídeos, divulgação e recursos adicionais entram quando fazem sentido para sua vitrine, com escopo e investimento próprios."],
] as const;

export default function LojasPage() {
  return (
    <div className={`${r.rua} ${ruaFonts} ${s.page} ${c.page}`} data-rua-root="">
      <RuaText />

      <section className={`${s.story} ${c.story}`} data-stage-root="" data-step="-1">
        <RuaStage id="solucoes" />
        <div className={`${r.wrap} ${r.pad} ${s.hero}`}>
          <p className={r.eyebrow}>Soluções para o comércio · NexuSync</p>
          <h1>Seu negócio online. <span className={r.hi}>Do seu jeito.</span></h1>
          <p className={r.lead}>
            Catálogos, cardápios e lojas virtuais com sua marca, seu domínio e ferramentas para gerenciar suas vendas. Um sistema, três jeitos de vender.
          </p>
          <div className={r.ctas}>
            <Cta href="#formatos">Encontrar minha solução</Cta>
            <Cta href={quote()} line>Conversar sobre meu negócio</Cta>
          </div>
          <p className={s.scrollHint} aria-hidden="true"><i />Do produto na vitrine ao pedido</p>
        </div>
        <StorySteps steps={journey} label="Do produto na vitrine ao pedido" getLabel="Na sua solução" />
      </section>

      <section className={`${r.sec} ${s.solid}`} id="formatos">
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Como seu cliente vai comprar?</p>
          <div className={s.split}>
            <h2 data-rua-type="">Três formatos. <span className={r.hi} data-hi="">Um lugar para seus produtos.</span></h2>
            <p className={r.lead}>Comece pela rotina do seu negócio. Cada solução tem seu caminho até o pedido e uma proposta com os recursos que você precisa.</p>
          </div>
          <div className={s.cards}>
            {commerceSolutions.map((solution, i) => (
              <article id={solution.id} key={solution.id} className={`${s.card} ${c.solutionCard}`}>
                <span>0{i + 1} · {solution.name}</span>
                <h3>{solution.title}</h3>
                <small>{solution.idealFor}</small>
                <p className={c.solutionGoal}>{solution.goal}</p>
                <p>{solution.description}</p>
                <ul className={s.feats}>{solution.items.map((item) => <li key={item}>{item}</li>)}</ul>
                <div className={c.solutionActions}>
                  <Link className={s.planBtn} href={quote(solution.interest)}>
                    <span>Quero {solution.id === "loja-virtual" ? "minha loja" : `meu ${solution.name.toLowerCase()}`}</span>
                    <em aria-hidden="true"><ArrowIcon /></em>
                  </Link>
                  <Link className={s.textLink} href={solution.href}>Conhecer {solution.title.toLowerCase()} <ArrowIcon /></Link>
                  <Link className={s.textLink} href={solution.demoHref}>Experimentar a demonstração <ArrowIcon /></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={`${r.sec} ${s.solid} ${s.alt}`} id="comparar">
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>A diferença aparece no pedido</p>
          <div className={s.split}>
            <h2 data-rua-type="">Escolha pelo jeito <span className={r.hi} data-hi="">que você vende.</span></h2>
            <p className={r.lead}>O formato muda conforme seu atendimento. Pagamentos, estoque, entrega e integrações são detalhados na proposta.</p>
          </div>
          <div className={s.compareWrap}>
            <table className={s.compare}>
              <caption>Compare catálogo online, cardápio e loja virtual</caption>
              <thead><tr><th scope="col">Na prática</th>{commerceSolutions.map((solution) => <th scope="col" key={solution.id}>{solution.name}</th>)}</tr></thead>
              <tbody>{compare.map(([label, ...values]) => (
                <tr key={label}><th scope="row">{label}</th>{values.map((value, i) => <td key={i}>{value}</td>)}</tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </section>

      <section className={`${r.sec} ${s.solid}`} id="exemplos">
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Experimente antes de conversar</p>
          <div className={s.split}>
            <h2 data-rua-type="">Abra. Escolha. <span className={r.hi} data-hi="">Faça o caminho do cliente.</span></h2>
            <p className={r.lead}>Demonstrações para conhecer a apresentação dos produtos e o fluxo de cada formato.</p>
          </div>
          <div className={s.examples}>
            {commerceSolutions.map((solution) => (
              <Link key={solution.id} href={solution.demoHref} className={s.example}>
                <div className={s.exampleTop} aria-hidden="true"><i /><i /><i /><span>{solution.name}</span></div>
                <small>{solution.title} · demonstração</small>
                <h3>{solution.demoTitle}</h3>
                <p>{solution.demoDescription}</p>
                <b>Abrir a demonstração <ArrowIcon /></b>
              </Link>
            ))}
          </div>
          <aside className={s.cross}>
            <p><b>Poucos produtos para começar?</b> A Vitrine 18 é a oferta para uma seleção de até 18 produtos.</p>
            <Link href="/vitrine-18">Conhecer a Vitrine 18 <ArrowIcon /></Link>
          </aside>
        </div>
      </section>

      <section className={`${r.sec} ${s.solid} ${s.alt}`} id="complementos">
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Sua vitrine pronta para receber gente</p>
          <div className={s.split}>
            <h2 data-rua-type="">Produtos no ar. <span className={r.hi} data-hi="">Agora, mostre ao seu cliente.</span></h2>
            <p className={r.lead}>Design, conteúdo, vídeos e campanhas complementam sua solução NexuSync. Cada ação leva o público até seus produtos.</p>
          </div>
          <div className={c.addons}>
            {commerceAddons.map((addon) => <article key={addon.title}><h3>{addon.title}</h3><p>{addon.text}</p></article>)}
          </div>
          <div className={r.ctas} style={{ marginTop: 28 }}>
            <Cta href={quote("crescimento")}>Quero divulgar minha vitrine</Cta>
            <Cta href="/plataforma#crescimento" line>Ver todos os recursos</Cta>
          </div>
        </div>
      </section>

      <section className={`${r.sec} ${s.solid}`} id="planos">
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Investimento com escopo claro</p>
          <div className={s.split}>
            <h2 data-rua-type="">Começar e continuar. <span className={r.hi} data-hi="">Tudo combinado.</span></h2>
            <p className={r.lead}>Você recebe implantação, mensalidade, prazo e recursos descritos na proposta. Os valores acompanham a solução e o tamanho da sua operação.</p>
          </div>
          <dl className={c.investment}>{investment.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl>
          <p className={c.investmentNote}><b>Sob proposta.</b> Domínio, taxas de meios de pagamento, serviços adicionais e verba de mídia são detalhados conforme o que você contratar.</p>
          <div className={r.ctas}><Cta href={quote()}>Pedir minha proposta</Cta><Cta href="#formatos" line>Rever os formatos</Cta></div>
        </div>
      </section>

      <section className={`${r.sec} ${s.solid} ${s.alt}`} id="faq">
        <div className={`${r.wrap} ${r.pad} ${s.faqGrid}`}>
          <div>
            <p className={r.eyebrow}>Antes de começar</p>
            <h2 data-rua-type="">Seu negócio. <span className={r.hi} data-hi="">Suas dúvidas.</span></h2>
            <p className={r.lead}>O que muda entre os formatos e como combinamos a implantação e a continuidade da solução.</p>
          </div>
          <div className={r.faq}>{shopFaqs.map(({ q, a }) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </div>
      </section>

      <section className={`${r.sec} ${s.solid} ${s.final}`}>
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Vamos acender sua vitrine?</p>
          <h2 data-rua-type="">Conte o que você vende. <span className={r.hi} data-hi="">A solução começa aí.</span></h2>
          <p className={`${r.lead} ${s.finalLead}`}>Sua loja, lancheria ou delivery com uma estrutura que acompanha seu jeito de atender.</p>
          <div className={r.ctas}><Cta href={quote()}>Conversar sobre meu comércio</Cta><Cta href="#exemplos" line>Experimentar as demonstrações</Cta></div>
        </div>
      </section>
    </div>
  );
}
