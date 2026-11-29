import s from "./rua.module.css";

const situations = [
  ["produtos", "Sem vitrine"],
  ["mensagens", "Só mensagens"],
  ["rotina", "Sem tempo"],
] as const;

/** Native radios keep the three scenes usable with touch, keyboard and without JavaScript. */
export function CommerceStories() {
  return (
    <>
      <fieldset className={s.stories} data-rua-play="">
        <legend className={s.storyLegend}>Qual situação faz parte do seu dia?</legend>
        {situations.map(([id, label], i) => (
          <div className={s.storyChoice} key={id}>
            <input className={s.storyRadio} type="radio" name="rua-story" value={id}
              id={`rua-story-${id}`} defaultChecked={i === 0} aria-controls={`rua-scene-${id}`} />
            <label id={`rua-story-label-${id}`} className={s.storyTab} htmlFor={`rua-story-${id}`}>
              <small aria-hidden="true">0{i + 1}</small><span>{label}</span>
            </label>
          </div>
        ))}
        <div className={s.storyPanels}>
          <div className={s.storyPanel} id="rua-scene-produtos" data-story="produtos" role="region" aria-labelledby="rua-story-label-produtos">
            <h3>O cliente procura sua loja. <span className={s.hi}>Cadê os produtos?</span></h3>
            <div className={`${s.mock} ${s.mBrowser}`} role="img" aria-label="Site da sua loja em construção: o cliente sai sem encontrar os produtos">
              <div className={s.mUrl}><i /><i /><i /><span>sua-loja.com.br</span></div>
              <div className={s.mLoad} />
              <div className={s.mEmpty}><b>Página em construção</b><span>volte em breve</span></div>
              <p className={s.mFoot}>Ele fecha a página e procura outra loja.</p>
            </div>
          </div>
          <div className={s.storyPanel} id="rua-scene-mensagens" data-story="mensagens" role="region" aria-labelledby="rua-story-label-mensagens">
            <h3>Ele quer comprar. <span className={s.hi}>Você precisa responder tudo.</span></h3>
            <div className={`${s.mock} ${s.mChat}`} role="img" aria-label="Clientes repetem as perguntas: qual o preço, tem pronta entrega e tem catálogo?">
              <span className={s.mMsg}>Qual o preço?</span>
              <span className={s.mMsg}>Tem pronta entrega?</span>
              <span className={s.mMsg}>Tem catálogo?</span>
              <span className={s.mTyping}><i /><i /><i /></span>
              <p className={s.mFoot}>As mesmas perguntas. Todo dia.</p>
            </div>
          </div>
          <div className={s.storyPanel} id="rua-scene-rotina" data-story="rotina" role="region" aria-labelledby="rua-story-label-rotina">
            <h3>Você cuida das vendas. <span className={s.hi}>A vitrine fica para depois.</span></h3>
            <div className={`${s.mock} ${s.mProg}`} role="img" aria-label="Vitrine 30% pronta: estrutura escolhida, fotos, preços e publicação pendentes">
              <div className={s.mProgHead}><span>Sua vitrine</span><span>30% pronta</span></div>
              <div className={s.mProgBar}><i /></div>
              <ul className={s.mList}>
                <li data-done="true">Escolher a estrutura</li>
                <li>Separar as fotos</li>
                <li>Atualizar os preços</li>
                <li>Colocar no ar</li>
              </ul>
            </div>
          </div>
        </div>
      </fieldset>
      <p className={s.closing}>Menos perguntas repetidas. <span>Mais facilidade para escolher.</span></p>
    </>
  );
}
