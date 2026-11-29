import Link from "next/link";
import { ruaFonts } from "@/components/rua/fonts";
import { ArrowIcon } from "@/components/rua/icons";
import { RuaText } from "@/components/rua/RuaText";
import r from "@/components/rua/rua.module.css";
import { pitangaSerif } from "@/components/vitrine/fonts";
import { PitangaStore } from "@/components/vitrine/PitangaStore";
import { Cta } from "../parts";
import {
  attempts, demoHref, designStarter, details, faqs, ladder, objections, offer, orderHref, receive, steps, thoughts, type Feeling,
} from "./content";
import { DirectToVitrine } from "./DirectToVitrine";
import { FloatingOfferCta } from "./FloatingOfferCta";
import v from "./vitrine18.module.css";

/** Página de oferta da Vitrine 18. Copy aprovada em 28/11/2026; preços em src/data. */
export default function Vitrine18Page() {
  return (
    <div className={`${r.rua} ${ruaFonts} ${pitangaSerif.variable} ${v.page}`} data-rua-root="">
      <RuaText />

      {/* 1. Abertura: o direct que se apaga e a vitrine que acende */}
      <section className={`${r.wrap} ${r.pad} ${v.hero}`}>
        <div className={v.heroText}>
          <p className={r.eyebrow}>Catálogo no celular para lojas de Instagram</p>
          <h1>
            Seus {offer.maxProducts} produtos mais vendidos num catálogo com o nome da sua loja, <span className={r.hi}>e o pedido chega pronto no seu WhatsApp.</span>
          </h1>
          <p className={r.lead}>
            Chega de mandar foto por foto no direct. Você envia as fotos e os preços, a gente monta, e em {offer.deliveryDays} dias úteis você tem um endereço próprio para pôr na bio.
          </p>
          <div className={`${r.ctas} ${v.heroCtas}`}>
            <Cta href="#oferta">Quero minha vitrine</Cta>
          </div>
          <p className={v.heroNote}>R$ {offer.price} · endereço .com.br e {offer.hostingMonths} meses no ar inclusos</p>
        </div>
        <DirectToVitrine />
      </section>

      {/* 2. Demonstração */}
      <section className={`${r.sec} ${v.band}`} id="demonstracao">
        <div className={`${r.wrap} ${r.pad} ${v.split}`}>
          <div>
            <p className={r.eyebrow}>Teste como dona</p>
            <h2 data-rua-type="">Marque uma bolsa como esgotada e <span className={r.hi} data-hi="">veja a vitrine apagar.</span></h2>
            <p className={r.lead}>
              Esta é a Ateliê Pitanga, uma loja de demonstração. Entre como dona, troque um preço, marque uma peça como esgotada. Depois vire cliente: escolha a cor e toque em pedir para ver a mensagem que chegaria no seu WhatsApp.
            </p>
            <div className={r.ctas}>
              <Cta href={demoHref} line>Abrir a vitrine de demonstração</Cta>
            </div>
          </div>
          <div className={v.demoPhone}>
            <div className={v.demoScreen}>
              <PitangaStore compact />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Como funciona */}
      <section className={r.sec}>
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Do direct à vitrine</p>
          <h2 data-rua-type="">Três passos, e o seu trabalho <span className={r.hi} data-hi="">termina no primeiro.</span></h2>
          <ol className={v.steps}>
            {steps.map((step, i) => (
              <li key={step.verb} data-done={i === steps.length - 1 ? "true" : undefined}>
                <span className={v.stepN}>{i + 1}</span>
                <h3>{step.verb}</h3>
                <p>{step.text}</p>
                <span className={v.pill}>{step.pill}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Dor em cena */}
      <section className={`${r.sec} ${v.band}`}>
        <div className={`${r.wrap} ${r.pad} ${v.split}`}>
          <div>
            <p className={r.eyebrow}>22h47, direct aberto</p>
            <h2 data-rua-type="">Ela pediu foto da bolsa azul. Você mandou oito. <span className={r.hi} data-hi="">Ela visualizou e sumiu.</span></h2>
            <p className={r.lead}>
              O dia de quem vende pelo Instagram termina no direct. A cliente pergunta preço, cor, tamanho, uma pergunta por vez, e cada resposta depende de você estar com o celular na mão.
            </p>
          </div>
          <ul className={v.thoughts}>
            {thoughts.map((t) => (
              <li key={t.text}>
                <FeelingIcon feeling={t.feeling} />
                <span>&ldquo;{t.text}&rdquo;</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Virada */}
      <section className={r.sec}>
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>O que você já tentou</p>
          <h2 data-rua-type="">Três tentativas, o mesmo buraco: <span className={r.hi} data-hi="">a cliente ainda precisa te perguntar.</span></h2>
          <p className={`${r.lead} ${v.wide}`}>
            O problema de fundo é sempre o mesmo, a <b className={v.named}>vitrine que depende de você</b>: a cliente só vê, escolhe e pede se você estiver ali para responder.
          </p>
          <ul className={v.attempts}>
            {attempts.map((a) => (
              <li key={a.title}>
                <h3>{a.title}</h3>
                <p>{a.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. O que você recebe */}
      <section className={`${r.sec} ${v.band}`}>
        <div className={`${r.wrap} ${r.pad} ${v.split}`}>
          <div>
            <p className={r.eyebrow}>Na sua mão</p>
            <h2 data-rua-type="">Uma vitrine com os seus campeões, um endereço com o seu nome e <span className={r.hi} data-hi="">um botão que trabalha por você.</span></h2>
          </div>
          <ul className={v.receive}>
            {receive.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      {/* 7. Detalhes que convencem */}
      <section className={r.sec}>
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>O que muda no seu dia</p>
          <h2 data-rua-type="">Pequenos detalhes que <span className={r.hi} data-hi="">tiram você do direct.</span></h2>
          <ul className={v.details}>
            {details.map((d) => (
              <li key={d.item}>
                <p><b>{d.lead}</b> {d.text}</p>
                <span className={v.pill}>{d.item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 8. Objeções */}
      <section className={`${r.sec} ${v.band}`}>
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Antes de você decidir</p>
          <h2 data-rua-type="">As quatro dúvidas que toda lojista tem, <span className={r.hi} data-hi="">respondidas sem rodeio.</span></h2>
          <dl className={v.objections}>
            {objections.map((o) => (
              <div key={o.q}>
                <dt>{o.q}</dt>
                <dd>{o.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 9. Oferta */}
      <section className={r.sec} id="oferta">
        <div className={`${r.wrap} ${r.pad}`}>
          <div className={v.offer}>
            <p className={r.eyebrow}>{offer.name}</p>
            <h2>Seus campeões no ar em {offer.deliveryDays} dias úteis, <span className={r.hi}>com o nome da sua loja.</span></h2>
            <p className={v.price}><small>R$</small> {offer.price}</p>
            <p className={v.payment}>no Pix ou à vista</p>
            <p className={v.includes}>
              Inclui: vitrine com até {offer.maxProducts} produtos, pedido pronto no WhatsApp, modo dono, endereço .com.br por 1 ano e {offer.hostingMonths} meses no ar.
            </p>
            <div className={`${r.ctas} ${v.offerCtas}`}>
              <Cta href={orderHref}>Quero minha vitrine</Cta>
            </div>
            <p className={v.addon}>
              <b>Complemento (opcional):</b> {designStarter.name}, 3 artes e 1 banner para divulgar a vitrine no Instagram, por R$ {designStarter.price}.
            </p>
          </div>

          <div className={v.ladderWrap}>
            <p className={r.eyebrow}>Quando a loja crescer</p>
            <ol className={v.ladder}>
              {ladder.map((step) => (
                <li key={step.name}>
                  <h3>{step.name}</h3>
                  <p className={v.ladderPrice}>Sob proposta</p>
                  <p>{step.text}</p>
                  <Link className={v.textLink} href={step.href}>Conhecer a solução <ArrowIcon /></Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 10. Quem faz */}
      <section className={`${r.sec} ${v.band}`}>
        <div className={`${r.wrap} ${r.pad} ${v.who}`}>
          <p className={r.eyebrow}>Quem monta a sua vitrine</p>
          <h2 data-rua-type="">Uma agência pequena, de Porto Alegre, que atende lojas <span className={r.hi} data-hi="">do Brasil todo pelo WhatsApp.</span></h2>
          <p className={r.lead}>
            A NexuSync faz sites, catálogos e cardápios para quem vende no celular. A conversa toda acontece no WhatsApp, e você fala com quem monta a sua vitrine.
          </p>
        </div>
      </section>

      {/* 11. Perguntas frequentes */}
      <section className={r.sec} id="perguntas">
        <div className={`${r.wrap} ${r.pad} ${v.split}`}>
          <div>
            <p className={r.eyebrow}>Dúvidas rápidas</p>
            <h2 data-rua-type="">O que as lojistas perguntam <span className={r.hi} data-hi="">antes de pedir.</span></h2>
          </div>
          <div className={r.faq}>
            {faqs.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 12. Chamada final */}
      <section className={`${r.sec} ${v.final}`} id="pedir">
        <div className={`${r.wrap} ${r.pad}`}>
          <p className={r.eyebrow}>Hoje à noite, no seu direct</p>
          <h2 data-rua-type="">Na próxima vez que perguntarem o preço, <span className={r.hi} data-hi="">mande a vitrine.</span></h2>
          <p className={`${r.lead} ${v.finalLead}`}>
            Em {offer.deliveryDays} dias úteis, a cliente escolhe sozinha, e o pedido chega pronto no seu WhatsApp.
          </p>
          <div className={r.ctas}>
            <Cta href={orderHref}>Quero minha vitrine</Cta>
          </div>
          <Link className={v.textLink} href={demoHref}>Ver a vitrine de demonstração <ArrowIcon /></Link>
        </div>
      </section>

      <FloatingOfferCta targetId="oferta" hideIds={["oferta", "pedir"]} />
    </div>
  );
}

/** Ícone do sentimento de cada pensamento (apagado: é a parte da dor). */
function FeelingIcon({ feeling }: { feeling: Feeling }) {
  const paths: Record<Feeling, React.ReactNode> = {
    cansaço: <path d="M5 9h4M15 9h4M8 16c2-1 6-1 8 0" />,
    irritação: <path d="M5 7l4 2M19 7l-4 2M8 17c2-2 6-2 8 0" />,
    vergonha: <><path d="M8 10h.01M16 10h.01M9 16h6" /><path d="M5 13h2M17 13h2" /></>,
    ansiedade: <path d="M8 9h.01M16 9h.01M8 16q2-2 4 0t4 0" />,
    frustração: <path d="M8 9h.01M16 9h.01M8 17c2-3 6-3 8 0" />,
  };
  return (
    <svg className={v.feeling} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      {paths[feeling]}
    </svg>
  );
}
