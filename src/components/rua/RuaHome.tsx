import Image from "next/image";
import Link from "next/link";
import { AttemptCards } from "./AttemptCards";
import { ruaFonts } from "./fonts";
import { contactWhatsApp, EMAIL, faqs, phases, pillars, proposalHref, WA_DISPLAY } from "./content";
import { ArrowIcon } from "./icons";
import { PlanReceipt } from "./PlanReceipt";
import { RuaEffects } from "./RuaEffects";
import { RuaNav } from "./RuaNav";
import { RuaText } from "./RuaText";
import { RuaWorld } from "./RuaWorld";
import { SearchSimulator } from "./SearchSimulator";
import { VideoModal } from "./VideoModal";
import s from "./rua.module.css";


const MARQUEE = ["Catálogo online", "Cardápio online", "Loja virtual", "Pedidos diretos", "Gestão comercial", "Sua marca online"];

function ProposalButton({ source, children, small }: { source: "header" | "hero" | "sites"; children: React.ReactNode; small?: boolean }) {
  return (
    <Link className={`${s.btn} ${s.btnAmber} ${small ? s.btnSm : ""}`} href={proposalHref(source)}>
      <span>{children}</span>
      <em aria-hidden="true"><ArrowIcon /></em>
    </Link>
  );
}

function WhatsAppButton({ href = contactWhatsApp }: { href?: string }) {
  return (
    <a className={`${s.btn} ${s.btnLine}`} href={href} target="_blank" rel="noopener noreferrer"
      data-analytics-section="sites" data-analytics-interest="nao-sei">
      <span>Falar no WhatsApp</span>
      <em aria-hidden="true"><ArrowIcon /></em>
    </a>
  );
}

export default function RuaHome() {
  return (
    <div className={`${s.rua} ${ruaFonts}`} data-rua-root="">
      <RuaWorld />
      <RuaEffects />
      <RuaText />

      <header className={s.nav}>
        <div className={`${s.wrap} ${s.pad} ${s.navInner}`}>
          <Link className={s.brand} href="/" aria-label="NexuSync, início">
            <Image src="/images/logo-text.png" width={517} height={91} sizes="150px" alt="NexuSync" priority />
          </Link>
          <RuaNav />
          <ProposalButton source="header" small>
            <b className={s.long}>Pedir minha proposta</b>
            <b className={s.short}>Proposta</b>
          </ProposalButton>
        </div>
      </header>

      {/* 01 hero */}
      <section className={`${s.hero} ${s.grab}`} id="top" data-key="0" data-rua-grab="">
        <div className={`${s.wrap} ${s.pad}`}>
          <div className={s.heroCopy}>
            <p className={s.eyebrow}>NexuSync · tecnologia para o comércio</p>
            <h1>
              Sua loja tem endereço. <span id="rua-hl" className={s.hl} data-lit="false">Agora, tenha presença.</span>
            </h1>
            <p className={s.sub}>
              Coloque seu catálogo, cardápio ou loja online com sua marca e tecnologia própria. Facilite os pedidos e leve mais clientes até seus produtos.
            </p>
            <ul className={s.bul}>
              <li><span><strong>Catálogo online:</strong> seus produtos e orçamentos pelo WhatsApp.</span></li>
              <li><span><strong>Cardápio online:</strong> menos perguntas, pedidos mais organizados.</span></li>
              <li><span><strong>Loja virtual:</strong> uma vitrine com sua marca, carrinho e compra online.</span></li>
            </ul>
            <div className={s.ctas}>
              <ProposalButton source="hero">Quero meu negócio online</ProposalButton>
              <VideoModal />
            </div>
            <Link href="/templates" className={s.floorLink}>ou experimente uma demonstração →</Link>
          </div>
          <SearchSimulator />
          <p className={s.hint} aria-hidden="true"><b />Role para ver como isso acontece ↓</p>
        </div>
      </section>

      <div className={s.marquee} aria-hidden="true">
        <div className={s.mq}>
          {[0, 1].map((copy) => (
            <div key={copy}>{MARQUEE.map((item) => <span key={item} style={{ display: "contents" }}><span>{item}</span><i /></span>)}</div>
          ))}
        </div>
      </div>

      {/* 02 dor */}
      <section className={s.sec} id="dor" data-key="1">
        <div className={`${s.wrap} ${s.pad}`}>
          <h2 className={s.scenesTitle} data-rua-type="">Seu negócio está aberto. <span className={s.hi} data-hi="">Sua vitrine está acesa?</span></h2>
          <div className={s.beat} data-rua-play="">
            <h3 data-rua-type="">O cliente procurou sua loja. <span className={s.hi} data-hi="">Não encontrou seus produtos.</span></h3>
            <p className={s.beatN}>1 de 3</p>
            <div className={`${s.mock} ${s.mBrowser}`} role="img" aria-label="Navegador aberto em sua-empresa.com.br mostrando só uma página em construção">
              <div className={s.mUrl}><i /><i /><i /><span>sua-empresa.com.br</span></div>
              <div className={s.mLoad} />
              <div className={s.mEmpty}><b>Página em construção</b><span>volte em breve</span></div>
              <p className={s.mFoot}>Sem encontrar os produtos, o cliente saiu.</p>
            </div>
          </div>
          <div className={s.beat} data-rua-play="">
            <h3 data-rua-type="">O cliente quer comprar. Mas precisa <span className={s.hi} data-hi="">perguntar tudo por mensagem.</span></h3>
            <p className={s.beatN}>2 de 3</p>
            <div className={`${s.mock} ${s.mChat}`} role="img" aria-label="Três mensagens de clientes perguntando preço, disponibilidade e catálogo">
              <span className={s.mMsg}>Qual o preço?</span>
              <span className={s.mMsg}>Tem pronta entrega?</span>
              <span className={s.mMsg}>Tem catálogo?</span>
              <span className={s.mTyping}><i /><i /><i /></span>
              <p className={s.mFoot}>…e as mesmas perguntas, todo dia.</p>
            </div>
          </div>
          <div className={s.beat} data-rua-play="">
            <h3 data-rua-type="">Você vende o dia inteiro. <span className={s.hi} data-hi="">Quando sobra tempo para a vitrine?</span></h3>
            <p className={s.beatN}>3 de 3</p>
            <div className={`${s.mock} ${s.mProg}`} role="img" aria-label="Seu site 30% pronto: modelo escolhido; textos, fotos e publicação pendentes">
              <div className={s.mProgHead}><span>Seu site</span><span><span data-rua-count="30">30</span>% pronto</span></div>
              <div className={s.mProgBar}><i /></div>
              <ul className={s.mList}>
                <li data-done="true">Escolher modelo</li>
                <li>Textos</li>
                <li>Fotos</li>
                <li>Publicar</li>
              </ul>
            </div>
            <p className={s.closing} data-rua-type="">Não falta esforço. <span>Falta uma vitrine que trabalhe com você.</span></p>
          </div>
        </div>
      </section>

      {/* 03 tentativas */}
      <section className={s.sec} id="tentativas" data-key="2">
        <div className={`${s.wrap} ${s.pad}`}>
          <div className={s.col}>
            <p className={s.eyebrow}>Seu negócio em vários canais</p>
            <h2 data-rua-type="">Cada canal ajuda. Mas onde <span className={s.hi} data-hi="">o cliente escolhe o que comprar?</span></h2>
            <p className={s.lead} data-rua-words="">Instagram, WhatsApp e Google aproximam clientes. Sua vitrine reúne produtos, preços e pedidos.</p>
            <p className={`${s.eyebrow} ${s.caption}`}>Toque ou passe o mouse em cada um</p>
          </div>
          <AttemptCards />
          <p className={s.triesFoot} data-rua-words="">Continue usando seus canais. Dê a todos eles um destino: sua própria vitrine.</p>
        </div>
      </section>

      {/* 04 agora */}
      <section className={`${s.sec} ${s.now}`} id="agora" data-key="3">
        <div className={`${s.wrap} ${s.pad}`}>
          <h2>Você está nesta página há <span className={s.timer} id="rua-timer">0:00</span>.</h2>
          <p className={s.lead} data-rua-words="">Uma boa experiência desperta curiosidade. No seu comércio, ela precisa também facilitar a escolha e o pedido.</p>
          <div className={s.ctas}>
            <ProposalButton source="sites">Quero minha vitrine online</ProposalButton>
            <WhatsAppButton />
          </div>
        </div>
      </section>

      {/* 05 método */}
      <section id="metodo" data-key="4">
        <div className={s.sec} style={{ paddingBottom: 0 }}>
          <div className={`${s.wrap} ${s.pad}`}>
            <div className={s.drill}>
              <div className={s.col}>
                <p className={s.eyebrow}>Como funciona</p>
                <h2 data-rua-type="">Ninguém compra uma furadeira porque quer <span className={s.hi} data-hi="">uma furadeira.</span></h2>
                <p className={s.lead} data-rua-words="">Compra pelo que consegue fazer com ela. Com sua vitrine é igual: você não precisa de páginas e botões por si só. Precisa facilitar a escolha e receber pedidos.</p>
                <p className={s.chain} id="rua-chain"><span>vitrine online</span>→<span>cliente entra</span>→<span>escolhe produtos</span>→<span>faz o pedido</span></p>
              </div>
              <svg id="rua-drill" viewBox="0 0 560 320" role="img" aria-label="Uma furadeira faz um furo na parede, e um quadro com um telefone tocando é pendurado nele">
                <rect x="380" y="0" width="180" height="320" fill="#0C1428" />
                <g stroke="rgba(150,176,255,.16)" strokeWidth="1">
                  <line x1="380" y1="64" x2="560" y2="64" /><line x1="380" y1="128" x2="560" y2="128" /><line x1="380" y1="192" x2="560" y2="192" /><line x1="380" y1="256" x2="560" y2="256" />
                  <line x1="440" y1="0" x2="440" y2="64" /><line x1="500" y1="64" x2="500" y2="128" /><line x1="440" y1="128" x2="440" y2="192" /><line x1="500" y1="192" x2="500" y2="256" />
                </g>
                <line x1="380" y1="0" x2="380" y2="320" stroke="#9AA6C2" strokeWidth="1.5" />
                <circle id="rua-hole" cx="384" cy="120" r="0" fill="#060A14" stroke="#7885a5" strokeWidth="1" />
                <g id="rua-dust" fill="#9AA6C2" opacity="0"><circle cx="370" cy="112" r="2" /><circle cx="364" cy="128" r="1.5" /><circle cx="372" cy="134" r="1.8" /><circle cx="358" cy="118" r="1.2" /></g>
                <g id="rua-drill-g">
                  <rect x="140" y="98" width="170" height="44" rx="10" fill="none" stroke="#EDF0F7" strokeWidth="2" />
                  <path d="M180 142 L168 222 Q166 236 180 236 L212 236 Q224 236 222 222 L226 142" fill="none" stroke="#EDF0F7" strokeWidth="2" />
                  <line x1="196" y1="160" x2="214" y2="160" stroke="#FFB547" strokeWidth="3" strokeLinecap="round" />
                  <rect x="310" y="108" width="26" height="24" rx="3" fill="none" stroke="#EDF0F7" strokeWidth="2" />
                  <line id="rua-bit" x1="336" y1="120" x2="384" y2="120" stroke="#9AA6C2" strokeWidth="4" strokeDasharray="5 4" />
                  <g stroke="#7885a5" strokeWidth="1.5"><line x1="160" y1="112" x2="160" y2="128" /><line x1="170" y1="112" x2="170" y2="128" /><line x1="180" y1="112" x2="180" y2="128" /></g>
                </g>
                <g id="rua-frame" opacity="0">
                  <line x1="384" y1="120" x2="350" y2="150" stroke="#9AA6C2" strokeWidth="1.2" />
                  <line x1="384" y1="120" x2="418" y2="150" stroke="#9AA6C2" strokeWidth="1.2" />
                  <rect x="318" y="150" width="132" height="104" fill="#060A14" stroke="#EDF0F7" strokeWidth="3" />
                  <rect x="326" y="158" width="116" height="88" fill="none" stroke="rgba(150,176,255,.16)" strokeWidth="1" />
                  <path d="M370 222 q-8 -22 0 -40 l10 -2 l6 14 l-6 6 q2 8 10 14 l6 -6 l14 6 l-2 10 q-18 8 -38 -2z" fill="#FFB547" />
                  <g id="rua-rings" fill="none" stroke="#FFB547" strokeWidth="2" strokeLinecap="round"><path d="M412 186 q8 8 2 18" /><path d="M420 178 q14 14 4 32" /></g>
                </g>
              </svg>
            </div>
          </div>
        </div>
        <div className={s.track} id="rua-track">
          <div className={s.stick}>
            <div className={`${s.wrap} ${s.pad}`}>
              <div className={s.mpanel}>
                <p className={s.mname} data-rua-type="">Como colocamos seu comércio online</p>
                <p className={s.day}><span>Etapa <span id="rua-step">1</span></span><small>/ 4</small></p>
                <div className={s.segs} id="rua-segs" aria-hidden="true">{phases.map(([title], i) => <i key={title} data-on={String(i === 0)} />)}</div>
                <ol className={s.phases} id="rua-phases">
                  {phases.map(([title, text], i) => (
                    <li key={title} data-state={i === 0 ? "on" : "off"}>
                      <span className={s.phaseN}>{String(i + 1).padStart(2, "0")}</span>
                      <div><b>{title}</b><span>{text}</span></div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 06 pra quem */}
      <section className={s.sec} id="praquem" data-key="5">
        <div className={`${s.wrap} ${s.pad}`}>
          <div className={s.center}>
            <p className={s.eyebrow}>Antes de pedir sua proposta</p>
            <h2 data-rua-type="">Feito para quem <span className={s.hi} data-hi="">vive do comércio.</span></h2>
            <div className={s.who}>
              <div className={s.yes}>
                <h3>É pra você se</h3>
                <ul data-rua-stagger="">
                  <li><span>você tem uma loja de bairro, ferragem ou comércio de produtos;</span></li>
                  <li><span>você trabalha com lancheria, pizzaria ou delivery;</span></li>
                  <li><span>você quer vender pela internet com sua própria marca;</span></li>
                  <li><span>você quer facilitar a escolha e os pedidos dos seus clientes.</span></li>
                </ul>
              </div>
              <div className={s.get}>
                <h3>O que você recebe</h3>
                <ul data-rua-stagger="">
                  <li><span>preço, prazo e escopo antes de começar;</span></li>
                  <li><span>uma vitrine adaptada ao celular e à sua marca;</span></li>
                  <li><span>ajustes previstos na proposta;</span></li>
                  <li><span>orientação para cuidar dos seus produtos e pedidos.</span></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 07 entregáveis */}
      <section className={s.sec} id="entregaveis" data-key="6">
        <div className={`${s.wrap} ${s.pad}`}>
          <div className={s.deliver}>
            <div>
              <p className={s.eyebrow}>Escolha sua solução</p>
              <h2 data-rua-type="">Negócios diferentes. <span className={s.hi} data-hi="">A mesma direção.</span></h2>
              <p className={s.lead} data-rua-words="">Escolha como seus clientes vão comprar. Conheça as possibilidades e experimente antes de pedir uma proposta.</p>
            </div>
            <PlanReceipt />
          </div>
        </div>
      </section>

      {/* 08 pilares */}
      <section className={s.sec} id="pilares" data-key="7">
        <div className={`${s.wrap} ${s.pad}`}>
          <div className={s.center}>
            <p className={s.eyebrow}>Além da vitrine</p>
            <h2 data-rua-type="">Acender a vitrine <span className={s.hi} data-hi="">é só o começo.</span></h2>
            <p className={s.lead} data-rua-words="">Tecnologia, gestão e ferramentas para seu comércio crescer.</p>
            <ol className={s.floors} id="rua-floors">
              {pillars.map((pillar, i) => (
                <li key={pillar.title} className={`${s.floor} ${i === 0 ? s.base : ""}`}>
                  <span className={s.floorN}>{String(i + 1).padStart(2, "0")}</span>
                  <div><h3>{pillar.title}</h3><p>{pillar.text}</p><Link href={pillar.href} className={s.floorLink}>{pillar.cta} →</Link></div>
                </li>
              ))}
            </ol>
            <p className={`${s.lead} ${s.alsoDesign}`} data-rua-words="">Design, campanhas e experiências são complementos da sua solução NexuSync, definidos conforme seu negócio.</p>
          </div>
        </div>
      </section>

      {/* faq */}
      <section className={s.sec} id="faq">
        <div className={`${s.wrap} ${s.pad}`}>
          <div className={s.center}>
            <p className={s.eyebrow}>Perguntas frequentes</p>
            <h2 data-rua-type="">Antes de <span className={s.hi} data-hi="">decidir.</span></h2>
            <div className={s.faq}>
              {faqs.map(([question, answer]) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* final */}
      <section className={`${s.final} ${s.grab}`} id="final" data-key="8" data-rua-grab="">
        <div className={`${s.wrap} ${s.pad}`}>
          <p className={s.eyebrow} style={{ justifyContent: "center" }}>Vamos começar?</p>
          <h2 data-rua-type="">Vamos <span className={s.hi} data-hi="">acender seu negócio?</span></h2>
          <p className={`${s.lead} ${s.finalLead}`} data-rua-words="">Conte o que você vende. Vamos encontrar a estrutura certa para seu comércio, com escopo e investimento antes de decidir.</p>
          <div className={s.ctas}>
            <ProposalButton source="sites">Quero meu negócio online</ProposalButton>
            <WhatsAppButton href={contactWhatsApp} />
          </div>
          <Link href="/templates" className={s.floorLink}>ou explore as demonstrações →</Link>
          <p className={s.contact}><span>{EMAIL}</span><span>WhatsApp {WA_DISPLAY}</span></p>
        </div>
      </section>

      <a className={s.waFloat} href={contactWhatsApp} target="_blank" rel="noopener noreferrer" aria-label="Falar com a NexuSync no WhatsApp"
        data-analytics-section="floating" data-analytics-interest="unspecified">
        <i>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z" />
            <path d="M9.2 8.6c.2-.5.6-.6.9-.6h.5c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .5-.1.6l-.5.6c.6 1.2 1.5 2.1 2.7 2.7l.6-.5c.2-.2.4-.2.6-.1l1.5.6c.3.1.4.3.4.5v.5c0 .3-.1.7-.6.9-.6.3-1.6.4-3-.3a8 8 0 0 1-3.5-3.5c-.7-1.4-.6-2.4-.3-3z" fill="currentColor" stroke="none" />
          </svg>
        </i>
        <span>Fale com a gente</span>
      </a>

      <footer className={s.footer}>
        <div className={`${s.wrap} ${s.pad} ${s.footerInner}`}>
          <span>© NexuSync</span>
          <span>Tecnologia para quem vive do comércio. Catálogos, cardápios e lojas virtuais.</span>
          <span><Link href="/quem-somos">Quem somos</Link> · <Link href="/privacidade">Privacidade</Link></span>
        </div>
      </footer>
    </div>
  );
}
