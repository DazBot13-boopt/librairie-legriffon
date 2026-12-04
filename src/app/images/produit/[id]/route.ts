import { prisma } from "@/lib/prisma";

// Sert l'image compressée d'un produit. Cache long mais revalidable :
// l'URL change de contenu quand l'admin remplace l'image, d'où le court
// max-age — les octets restent hors des requêtes catalogue.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const image = await prisma.productImage.findUnique({
    where: { productId: id },
  });

  if (!image) {
    return new Response("Image introuvable", { status: 404 });
  }

  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.mime,
      "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
    },
  });
}
