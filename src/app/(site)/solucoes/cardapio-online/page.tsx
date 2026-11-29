import { SolutionPage, solutionMetadata } from "@/components/servicos/solucao/SolutionPage";

export const metadata = solutionMetadata("cardapio");

export default function Page() {
  return <SolutionPage id="cardapio" />;
}
