import ChatGuessrRoom from "@/components/chatguessr/ChatGuessrRoom";
import { nexuSyncMetadata } from "@/lib/site-metadata";

export const metadata = nexuSyncMetadata({
  title: "ChatGuessr | Escritório Noir 3D",
  description:
    "Demonstração interativa Film Noir do ChatGuessr: escritório de detetive 3D em preto e branco com destaques interativos Sin City: telefone, pasta do caso, máquina de escrever, rádio amador, TV dos campeonatos, quadro dos suspeitos e carimbos de dificuldade.",
  path: "/templates/chatguessr",
  noindex: true,
});

export default function Page() {
  return <ChatGuessrRoom />;
}
