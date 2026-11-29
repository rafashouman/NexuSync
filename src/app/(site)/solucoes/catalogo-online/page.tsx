import { SolutionPage, solutionMetadata } from "@/components/servicos/solucao/SolutionPage";

export const metadata = solutionMetadata("catalogo");

export default function Page() {
  return <SolutionPage id="catalogo" />;
}
