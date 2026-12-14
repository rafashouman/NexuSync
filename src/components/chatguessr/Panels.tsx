"use client";

/* Os formulários do site, cada um como uma ficha criminal noir que sai do objeto clicado. */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRoom, sfx } from "./store";
import { BRACKET_SIZE, CHANNELS, DIFFICULTIES, FAQ, GAMES, LANGS, RANKING_TABS, SITE, TOP_LIVES, TOP_PLAYERS, TV_TABS, bracketNames, hotspotById, type HotspotId } from "./data";
import ChatGuessrLogo from "./Logo";
import s from "./chatguessr.module.css";

function Sheet({ kicker, title, children }: { kicker: string; title: string; children: ReactNode }) {
  return (
    <>
      <p className={s.kicker}>{kicker}</p>
      <h2 className={s.sheetTitle}>{title}</h2>
      {children}
    </>
  );
}

function GoTo({ id, children }: { id: HotspotId; children: ReactNode }) {
  return (
    <button type="button" className={s.linkBtn} onClick={() => useRoom.getState().open(id)}>
      {children}
    </button>
  );
}

/* Telefone: discar o canal da live. */
function ChannelForm() {
  const channel = useRoom((st) => st.channel);
  const [value, setValue] = useState(channel);
  const input = useRef<HTMLInputElement>(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => input.current?.focus({ preventScroll: true }), 450);
    return () => clearTimeout(t);
  }, []);
  const clean = (v: string) => v.replace(/^https?:\/\/(www\.)?twitch\.tv\//i, "").replace(/[^a-zA-Z0-9_]/g, "").slice(0, 25);
  const submit = (v: string) => {
    const c = clean(v);
    if (!c) return;
    useRoom.getState().setChannel(c);
    setValue(c);
    setSaved(true);
    sfx.done();
  };
  return (
    <Sheet kicker="Passo 1 · Telefone" title="De qual live é o chat?">
      <p className={s.body}>Digite o canal da Twitch. Se ainda não tivermos o chat dele, o histórico público é importado na hora.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(value);
        }}
      >
        <label htmlFor="cg-canal" className={s.label}>
          Canal
        </label>
        <div className={s.typeField}>
          <span aria-hidden>twitch.tv/</span>
          <input
            ref={input}
            id="cg-canal"
            name="canal"
            autoComplete="off"
            spellCheck={false}
            value={value}
            placeholder="nome_do_canal"
            onChange={(e) => {
              setValue(clean(e.target.value));
              setSaved(false);
              sfx.key();
              useRoom.getState().setChannel(clean(e.target.value));
            }}
          />
        </div>
        <p className={s.label}>Canais no ranking</p>
        <div className={s.chips}>
          {CHANNELS.map((c) => (
            <button key={c} type="button" className={s.chip} data-on={channel === c} onClick={() => submit(c)}>
              {c}
            </button>
          ))}
        </div>
        <button type="submit" className={s.primary} disabled={!value}>
          Discar o canal
        </button>
      </form>
      {saved && (
        <p className={s.ok} role="status">
          Canal anotado: <strong>{channel}</strong>. <GoTo id="quadro">Agora escolha o caso no quadro →</GoTo>
        </p>
      )}
    </Sheet>
  );
}

/* Rádio amador: login com a Twitch. */
function LoginForm() {
  return (
    <Sheet kicker="Rádio amador" title="Sintonizar a Twitch">
      <p className={s.body}>Dá para jogar sem conta. Entrando com a Twitch, suas partidas passam a contar no ranking e você pode pedir canais novos.</p>
      <ul className={s.list}>
        <li>O login não pede e-mail nem permissões da conta.</li>
        <li>Guardamos login, nome, foto, cor do nick, partidas e pontos.</li>
      </ul>
      <a className={s.primary} href={`${SITE}/api/auth/twitch`} target="_blank" rel="noopener noreferrer">
        Entrar com a Twitch
      </a>
      <p className={s.note}>Abre o ChatGuessr em outra aba.</p>
    </Sheet>
  );
}

/* Quadro: escolher o jogo. */
function GameForm() {
  const game = useRoom((st) => st.game);
  return (
    <Sheet kicker="Passo 2 · Quadro dos Suspeitos" title="Qual caso você vai investigar?">
      <fieldset className={s.fieldset}>
        <legend className={s.srOnly}>Escolha o jogo</legend>
        <div className={s.games}>
          {GAMES.map((g) => (
            <label key={g.id} className={s.game} data-on={game === g.id}>
              <input
                type="radio"
                name="jogo"
                value={g.id}
                checked={game === g.id}
                onChange={() => {
                  useRoom.getState().setGame(g.id);
                  sfx.pick();
                }}
              />
              <span className={s.gameTag}>{g.tag}</span>
              <span className={s.gameName}>{g.name}</span>
              <span className={s.gameText}>{g.text}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {game && (
        <p className={s.ok} role="status">
          <GoTo id="carimbos">Carimbar a dificuldade →</GoTo>
        </p>
      )}
    </Sheet>
  );
}

/* Carimbos: dificuldade. */
function DifficultyForm() {
  const difficulty = useRoom((st) => st.difficulty);
  return (
    <Sheet kicker="Passo 3 · Dificuldade do Caso" title="Carimbe o nível">
      <p className={s.body}>Quanto mais difícil, mais parecidas as alternativas, mais opções, menos pistas ou mais partes escondidas.</p>
      <fieldset className={s.fieldset}>
        <legend className={s.srOnly}>Dificuldade</legend>
        <div className={s.stamps}>
          {DIFFICULTIES.map((d) => (
            <label key={d.id} className={s.stamp} data-on={difficulty === d.id} style={{ "--stamp": d.darkColor } as React.CSSProperties}>
              <input
                type="radio"
                name="dificuldade"
                value={d.id}
                checked={difficulty === d.id}
                onChange={() => {
                  useRoom.getState().setDifficulty(d.id);
                  sfx.pick();
                }}
              />
              <span className={s.stampName}>{d.name}</span>
              <span className={s.stampPts}>{d.points} pts por acerto</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className={s.ok}>
        <GoTo id="pasta">Abrir a pasta e começar →</GoTo>
      </p>
    </Sheet>
  );
}

/* Pasta do caso: resumo e início da partida. */
function StartForm() {
  const { channel, game, difficulty } = useRoom();
  const g = GAMES.find((x) => x.id === game);
  const d = DIFFICULTIES.find((x) => x.id === difficulty)!;
  const ready = Boolean(channel && g);
  return (
    <Sheet kicker="Pasta do caso" title={ready ? "Tudo pronto, detetive." : "Ainda faltam pistas"}>
      <dl className={s.summary}>
        <div>
          <dt>Canal</dt>
          <dd>{channel ? `twitch.tv/${channel}` : <GoTo id="telefone">escolher no telefone</GoTo>}</dd>
        </div>
        <div>
          <dt>Jogo</dt>
          <dd>{g ? g.name : <GoTo id="quadro">escolher no quadro</GoTo>}</dd>
        </div>
        <div>
          <dt>Nível</dt>
          <dd>
            {d.name} · {d.points} pts por acerto
          </dd>
        </div>
      </dl>
      {g && <p className={s.body}>{g.text}</p>}
      <a
        className={s.primary}
        aria-disabled={!ready}
        href={ready ? SITE : undefined}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          if (!ready) e.preventDefault();
          else sfx.done();
        }}
      >
        Jogar no ChatGuessr
      </a>
      <p className={s.note}>
        Sem login a partida não entra no ranking. <GoTo id="radio">Entrar pelo rádio</GoTo>
      </p>
    </Sheet>
  );
}

/* Arquivo: ranking. */
function RankingForm() {
  const tab = useRoom((st) => st.rankingTab);
  const channel = useRoom((st) => st.rankingChannel);
  const general = tab === 0 && !channel;
  return (
    <Sheet kicker="Casos · Ranking" title="Quem está no topo">
      <p className={s.body}>Pontos somados nas partidas de quem joga logado com a Twitch. Atualiza a cada minuto.</p>
      <div className={s.tabs} role="tablist" aria-label="Modo">
        {RANKING_TABS.map((t, i) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={tab === i}
            className={s.tab}
            onClick={() => {
              useRoom.getState().setRankingTab(i);
              sfx.turn();
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <label htmlFor="cg-rank-canal" className={s.label}>
        Canal
      </label>
      <select id="cg-rank-canal" className={s.select} value={channel} onChange={(e) => useRoom.getState().setRankingChannel(e.target.value)}>
        <option value="">Todos os canais</option>
        {CHANNELS.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      {general ? (
        <div className={s.tables}>
          <RankTable title="Top 5 geral" rows={TOP_PLAYERS} />
          <RankTable title="Lives que mais pontuaram" rows={TOP_LIVES} />
        </div>
      ) : (
        <p className={s.drawerEmpty}>Esta gaveta é preenchida ao vivo no site.</p>
      )}
      <a className={s.secondary} href={`${SITE}/leaderboard`} target="_blank" rel="noopener noreferrer">
        Ver ranking completo
      </a>
    </Sheet>
  );
}

function RankTable({ title, rows }: { title: string; rows: { nick: string; pts: number }[] }) {
  return (
    <table className={s.table}>
      <caption>{title}</caption>
      <tbody>
        {rows.map((r, i) => (
          <tr key={r.nick}>
            <td>{i + 1}º</td>
            <td>{r.nick}</td>
            <td>{r.pts.toLocaleString("pt-BR")} pts</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* Estante: perguntas frequentes. */
function FaqForm() {
  const [open, setOpen] = useState(0);
  return (
    <Sheet kicker="Estante" title="Perguntas frequentes">
      <div className={s.faq}>
        {FAQ.map((f, i) => (
          <div key={f.q} className={s.book} style={{ "--spine": f.color } as React.CSSProperties}>
            <button
              type="button"
              aria-expanded={open === i}
              onClick={() => {
                setOpen(open === i ? -1 : i);
                sfx.turn();
              }}
            >
              {f.q}
            </button>
            {open === i && <p>{f.a}</p>}
          </div>
        ))}
      </div>
    </Sheet>
  );
}

/* Globo: idioma. */
function LangForm() {
  const lang = useRoom((st) => st.lang);
  return (
    <Sheet kicker="Globo" title="Idioma">
      <fieldset className={s.fieldset}>
        <legend className={s.srOnly}>Idioma</legend>
        <div className={s.chips}>
          {LANGS.map((l) => (
            <label key={l.id} className={s.chip} data-on={lang === l.id}>
              <input
                type="radio"
                name="idioma"
                value={l.id}
                checked={lang === l.id}
                onChange={() => {
                  useRoom.getState().setLang(l.id);
                  sfx.pick();
                }}
              />
              {l.name}
            </label>
          ))}
        </div>
      </fieldset>
      <p className={s.note}>Gire o globo: a sala e os textos flutuantes trocam para o idioma escolhido.</p>
    </Sheet>
  );
}

/* Máquina de escrever: recado para os mods (o papel na máquina mostra o que você digita). */
function FeedbackForm() {
  const draft = useRoom((st) => st.draft);
  const [sent, setSent] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const t = setTimeout(() => input.current?.focus({ preventScroll: true }), 450);
    return () => clearTimeout(t);
  }, []);
  return (
    <Sheet kicker="Máquina de escrever" title="Achou um erro ou teve uma ideia?">
      <p className={s.body}>Bata o recado à máquina. O papel que sai dela mostra o que você escreve, e o recado vai para o mural da estante.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const t = draft.trim();
          if (!t) return;
          useRoom.getState().addNote(t.slice(0, 120));
          useRoom.getState().setDraft("");
          setSent(true);
          sfx.done();
        }}
      >
        <label htmlFor="cg-feedback" className={s.label}>
          Seu recado
        </label>
        <textarea
          ref={input}
          id="cg-feedback"
          name="feedback"
          className={s.textarea}
          rows={4}
          maxLength={120}
          value={draft}
          onChange={(e) => {
            useRoom.getState().setDraft(e.target.value);
            setSent(false);
            sfx.key();
          }}
          placeholder="Ex.: o modo Oculto podia ter dica no fácil"
        />
        <button type="submit" className={s.primary} disabled={!draft.trim()}>
          Tirar do rolo e pregar no mural
        </button>
      </form>
      {sent && (
        <p className={s.ok} role="status">
          Recado preso no mural com alfinete vermelho.{" "}
          <button
            type="button"
            className={s.linkBtn}
            onClick={() => {
              useRoom.getState().setWall("estante");
              sfx.turn();
            }}
          >
            Ver o mural na estante →
          </button>
        </p>
      )}
    </Sheet>
  );
}

/* TV dos campeonatos: menu analógico (criar sala, entrar, moderação, assistir e sair). */
function TvForm() {
  const tab = useRoom((st) => st.tvTab);
  const channel = useRoom((st) => st.channel);
  const roomName = useRoom((st) => st.roomName);
  const roomOpen = useRoom((st) => st.roomOpen);
  const joined = useRoom((st) => st.joined);
  const locked = useRoom((st) => st.locked);
  const order = useRoom((st) => st.order);
  const names = bracketNames(order, joined);
  const timer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const duels = [0, 1, 2, 3].map((i) => (
    <li key={i}>
      <span>{i + 1}</span>
      <span>{names[i * 2]}</span>
      <i aria-hidden>×</i>
      <span>{names[i * 2 + 1]}</span>
    </li>
  ));

  const watch = () => {
    sfx.done();
    useRoom.getState().glitchTv();
    // Perda de sinal: sai do efeito de TV e volta para o gráfico padrão (a pasta aberta).
    timer.current = window.setTimeout(() => {
      if (useRoom.getState().focus === "tv") useRoom.getState().open("pasta");
    }, 650);
  };

  return (
    <Sheet kicker="TV · Canal 3" title="Campeonatos do canal">
      <div className={s.tvTabs} role="tablist" aria-label="Menu da TV">
        {TV_TABS.map((t, i) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === i}
            className={s.tvTab}
            onClick={() => {
              useRoom.getState().setTvTab(i);
              sfx.turn();
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 0 && (
        <>
          <p className={s.body}>O streamer cria um campeonato do próprio canal. Cada partida é um duelo.</p>
          <label htmlFor="cg-sala" className={s.label}>
            Nome do campeonato
          </label>
          <div className={s.typeField}>
            <input
              id="cg-sala"
              name="sala"
              autoComplete="off"
              value={roomName}
              placeholder="Copa do chat"
              onChange={(e) => {
                useRoom.getState().setRoomName(e.target.value);
                sfx.key();
              }}
            />
          </div>
          <p className={s.label}>Canal</p>
          <p className={s.body}>{channel ? `twitch.tv/${channel}` : <GoTo id="telefone">escolher no telefone</GoTo>}</p>
          <button
            type="button"
            className={s.primary}
            disabled={!roomName.trim() || roomOpen}
            onClick={() => {
              useRoom.getState().openRoom();
              sfx.done();
            }}
          >
            {roomOpen ? "Sala aberta" : "Abrir a sala"}
          </button>
          {roomOpen && (
            <p className={s.ok} role="status">
              Sala aberta. A TV já está ao vivo.{" "}
              <button type="button" className={s.linkBtn} onClick={() => useRoom.getState().setTvTab(1)}>
                Chamar o chat para entrar →
              </button>
            </p>
          )}
          <p className={s.note}>
            Prévia: o campeonato de verdade é criado no{" "}
            <a className={s.linkBtn} href={SITE} target="_blank" rel="noopener noreferrer">
              ChatGuessr
            </a>
            .
          </p>
        </>
      )}

      {tab === 1 && (
        <>
          <p className={s.body}>O chat se inscreve na sala e a chave é sorteada.</p>
          {!roomOpen ? (
            <p className={s.drawerEmpty}>
              Nenhuma sala aberta.{" "}
              <button type="button" className={s.linkBtn} onClick={() => useRoom.getState().setTvTab(0)}>
                Criar uma sala
              </button>
            </p>
          ) : (
            <>
              <ul className={s.tvList}>{duels}</ul>
              <button
                type="button"
                className={s.primary}
                disabled={joined || locked}
                onClick={() => {
                  useRoom.getState().joinRoom();
                  sfx.pick();
                }}
              >
                {joined ? "Você está na chave" : locked ? "Inscrições travadas" : "Entrar na sala"}
              </button>
            </>
          )}
        </>
      )}

      {tab === 2 && (
        <>
          <p className={s.body}>Quem modera trava as inscrições e sorteia a chave.</p>
          <div className={s.tvActions}>
            <button
              type="button"
              className={s.secondary}
              aria-pressed={locked}
              disabled={!roomOpen}
              onClick={() => {
                useRoom.getState().toggleLock();
                sfx.pick();
              }}
            >
              {locked ? "Abrir inscrições" : "Travar inscrições"}
            </button>
            <button
              type="button"
              className={s.primary}
              disabled={!roomOpen}
              onClick={() => {
                useRoom.getState().shuffleBracket();
                sfx.pick();
              }}
            >
              Sortear a chave
            </button>
          </div>
          {roomOpen ? <ul className={s.tvList}>{duels}</ul> : <p className={s.note}>Abra uma sala para moderar.</p>}
        </>
      )}

      {tab === 3 && (
        <>
          <p className={s.body}>Ganha quem fizer mais pontos no duelo; no empate, quem respondeu mais rápido.</p>
          <ul className={s.tvList}>{duels}</ul>
          <button type="button" className={s.primary} onClick={watch}>
            Assistir um duelo
          </button>
          <p className={s.note}>A TV perde o sinal e volta para a pasta do caso.</p>
        </>
      )}

      {tab === 4 && (
        <>
          <p className={s.body}>Sair da sala apaga a inscrição e a sala deste teste ({BRACKET_SIZE} vagas).</p>
          <div className={s.tvActions}>
            <button
              type="button"
              className={s.primary}
              disabled={!roomOpen}
              onClick={() => {
                useRoom.getState().leaveRoom();
                sfx.turn();
              }}
            >
              Sair da sala
            </button>
            <button type="button" className={s.secondary} onClick={() => useRoom.getState().close()}>
              Voltar para a sala
            </button>
          </div>
        </>
      )}
    </Sheet>
  );
}

const FORMS: Record<HotspotId, () => ReactNode> = {
  telefone: ChannelForm,
  radio: LoginForm,
  tv: TvForm,
  maquina: FeedbackForm,
  pasta: StartForm,
  quadro: GameForm,
  carimbos: DifficultyForm,
  arquivo: RankingForm,
  livros: FaqForm,
  globo: LangForm,
};

export default function Panel({ backLabel }: { backLabel: string }) {
  const focus = useRoom((st) => st.focus);
  // Mantém o último conteúdo enquanto o papel sai de cena.
  const [last, setLast] = useState<HotspotId | null>(null);
  if (focus && focus !== last) setLast(focus);
  const shown = focus ?? last;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && useRoom.getState().focus) useRoom.getState().close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const Form = shown ? FORMS[shown] : null;
  return (
    <aside className={s.panel} data-open={Boolean(focus)} inert={!focus} aria-label={shown ? hotspotById(shown).label : undefined}>
      <div className={s.paper} key={shown ?? "none"} data-skin={shown === "tv" ? "tv" : undefined}>
        <div className={s.paperHead}>
          <button type="button" className={s.close} onClick={() => useRoom.getState().close()}>
            ← {backLabel}
          </button>
          <ChatGuessrLogo variant={shown === "tv" ? "dark" : "light"} className={s.paperBrand} />
        </div>
        {Form && <Form />}
      </div>
    </aside>
  );
}
