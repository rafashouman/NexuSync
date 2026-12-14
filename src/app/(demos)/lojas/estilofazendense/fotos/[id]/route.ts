import { readPhoto } from "@/lib/estilo-catalog";

/** Foto enviada pelo painel. O id nunca muda de conteúdo (foto nova = id novo), então o cache pode ser eterno. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const photo = await readPhoto(id);
    if (!photo) return new Response("Foto não encontrada.", { status: 404 });
    return new Response(new Uint8Array(photo.data), {
      headers: {
        "Content-Type": photo.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Could not read the store photo.", error);
    return new Response("Foto indisponível agora.", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
