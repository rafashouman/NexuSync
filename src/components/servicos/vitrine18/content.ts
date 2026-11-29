import { designPlans } from "@/data/designPlans";
import { sitePlans, vitrine18 } from "@/data/sitePlans";
import { waLink } from "@/lib/site-config";

/** Copy aprovada da página de oferta da Vitrine 18 (28/11/2026). Preços vêm de src/data. */

const plan = (name: string) => {
  const found = sitePlans.find((p) => p.name === name);
  if (!found) throw new Error(`Plano ${name} não encontrado em sitePlans.ts`);
  return found;
};

export const offer = vitrine18;
export const go = plan("Go");
export const presence = plan("Presence");
export const pulse = plan("Pulse");
export const designStarter = designPlans.find((p) => p.name === "Design Starter")!;

export const orderHref = waLink(vitrine18.waMessage);
export const demoHref = "/templates/vitrine-pitanga";

/** O direct da abertura: as perguntas repetidas que a vitrine responde sozinha. */
export const directMessages = ["qual o preço?", "tem no M?", "manda foto da azul?", "ainda tem a caramelo?", "quanto fica a bolsa?"] as const;

export const steps = [
  { verb: "Envie", text: "Você preenche um formulário com fotos, preços e opções de cada produto, em cerca de 15 minutos.", pill: "formulário enviado" },
  { verb: "Aprove", text: "Você recebe o link da vitrine montada e pede o ajuste que quiser.", pill: "vitrine do seu jeito" },
  { verb: "No ar", text: `Em até ${vitrine18.deliveryDays} dias úteis, a vitrine abre no endereço com o nome da sua loja.`, pill: "link pronto para a bio" },
] as const;

export type Feeling = "cansaço" | "irritação" | "vergonha" | "ansiedade" | "frustração";

export const thoughts: readonly { feeling: Feeling; text: string }[] = [
  { feeling: "cansaço", text: "Já respondi esse preço hoje. Três vezes." },
  { feeling: "irritação", text: "Vendi a última caramelo ontem e ainda tem gente pedindo." },
  { feeling: "vergonha", text: "Ela perguntou se a loja tem site. Mandei o Linktree." },
  { feeling: "ansiedade", text: "Se eu não responder agora, ela compra em outra loja." },
  { feeling: "frustração", text: "Atualizei o PDF semana passada. Já está velho." },
];

export const attempts = [
  { title: "Catálogo do WhatsApp Business.", text: "É de graça e funciona, mas fica dentro do aplicativo. Não leva o nome da sua loja, e quem não tem o seu número nunca chega nele." },
  { title: "Loja grátis de plataforma.", text: "Antes de mostrar o primeiro produto, pede frete, meio de pagamento e configuração. Muita lojista desiste no meio, e a loja fica pela metade." },
  { title: "PDF no Canva.", text: "Fica bonito no dia em que você faz e velho no dia seguinte. E a cliente não consegue pedir por ele, então volta para o direct." },
] as const;

export const receive = [
  `Página-vitrine com até ${vitrine18.maxProducts} produtos (foto, nome, preço e até ${vitrine18.maxOptions} opções, como cor ou tamanho)`,
  "Página própria para cada produto, com link para mandar no direct",
  `Ajuda para escolher quais são os ${vitrine18.maxProducts}`,
  "Botão “Pedir no WhatsApp” com a mensagem pronta",
  "Modo dono para trocar preço e foto e marcar esgotado pelo celular",
  "Endereço .com.br com o nome da loja, no seu CPF ou CNPJ, por 1 ano",
  `${vitrine18.hostingMonths} meses no ar no servidor da NexuSync`,
  "Nome e cidade da loja preparados para quando procurarem no Google",
  "1 rodada de ajuste",
] as const;

export const details = [
  { lead: "Esgotou?", text: "Um toque no celular e a peça sai da vitrine antes que alguém peça.", item: "Modo dono" },
  { lead: "A mensagem chega com produto, cor e tamanho escritos,", text: "sem você perguntar “qual delas?”.", item: "Botão de pedido" },
  { lead: "Tamanho P, M e G ou três cores:", text: "a cliente escolhe antes de chamar.", item: "Opções de cada produto" },
  { lead: "O endereço fica registrado no seu nome.", text: "Se um dia você sair da NexuSync, ele continua seu.", item: "Endereço .com.br" },
  { lead: "Perguntaram da bolsa caramelo? Mande o link dela:", text: "foto, preço, medidas e cores numa página só daquela peça.", item: "Página de cada produto" },
  { lead: "A cliente abre direto no navegador do celular,", text: "sem baixar aplicativo nem criar conta.", item: "Página-vitrine" },
  { lead: "Mostrar 200 peças cansa quem olha.", text: `Os ${vitrine18.maxProducts} que mais vendem levam a cliente direto ao que ela queria.`, item: `Escolha dos ${vitrine18.maxProducts}` },
  { lead: `${capitalize(numberWord(vitrine18.hostingMonths))} meses sem pagar nada`, text: "para a vitrine ficar no ar.", item: "Hospedagem" },
] as const;

export const objections = [
  {
    q: `“Só ${vitrine18.maxProducts} produtos? Eu tenho muito mais.”`,
    a: `Faz sentido querer mostrar tudo. Só que a maior parte das vendas costuma sair de poucas peças, e são elas que a cliente procura. As outras ela pede no WhatsApp. Quando quiser mostrar o estoque inteiro, o Catálogo Completo aceita até ${vitrine18.completeMaxProducts} produtos.`,
  },
  {
    q: "“O catálogo do WhatsApp é de graça.”",
    a: "É mesmo, e pode continuar usando. A vitrine faz o que ele não faz: tem o nome da sua loja no endereço, abre fora do WhatsApp, funciona no link da bio e pode ser encontrada no Google.",
  },
  {
    q: `“Depois dos ${vitrine18.hostingMonths} meses vou pagar para sempre?”`,
    a: `Você decide no mês ${vitrine18.hostingMonths}. Pode manter a vitrine por R$ ${vitrine18.keepMonthly} por mês ou subir para o Catálogo Completo, com mais ${vitrine18.completeHostingMonths} meses no ar inclusos. O endereço é seu desde o primeiro dia e não fica preso com a gente.`,
  },
  {
    q: "“Não entendo de internet, vou ter trabalho.”",
    a: "O seu trabalho é preencher um formulário com fotos e preços. Depois, trocar preço é como editar um post: abrir, mudar e salvar.",
  },
] as const;

export const ladder = [
  { name: "Catálogo Completo", price: go.price, from: true, text: `Sacola com vários itens, categorias e busca, preço de/por e parcelado. Se subir até o mês ${vitrine18.hostingMonths}, os R$ ${vitrine18.price} da vitrine viram crédito.` },
  { name: presence.name, price: presence.price, from: false, text: "Várias páginas, catálogo completo e a história da loja." },
  { name: pulse.name, price: pulse.price, from: false, text: "Loja com pagamento online e frete." },
] as const;

export const faqs: readonly (readonly [string, string])[] = [
  ["Preciso ter CNPJ?", "Não. O endereço .com.br pode ser registrado no seu CPF."],
  ["A cliente paga pela vitrine?", "Não. Ela manda o pedido no WhatsApp, e você combina pagamento e entrega do jeito que já faz hoje."],
  ["Posso trocar os produtos depois?", `Sim. Preço, foto e esgotado você troca pelo modo dono, dentro do limite de ${vitrine18.maxProducts} produtos.`],
  ["Quanto custa o endereço depois do primeiro ano?", `R$ ${vitrine18.domainRenewal} por ano, pagos por você direto no registro.br, o órgão que cuida dos endereços .com.br.`],
  ["Vocês atendem a minha cidade?", "Sim. Tudo é feito à distância, pelo WhatsApp e pelo formulário."],
];

function numberWord(n: number) {
  return ({ 6: "seis", 12: "doze" } as Record<number, string>)[n] ?? String(n);
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
