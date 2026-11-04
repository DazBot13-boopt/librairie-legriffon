import { CatalogSection } from "@/components/catalog/catalog-section";

export default async function DietetiquePage(props: PageProps<"/dietetique">) {
  const searchParams = await props.searchParams;

  return (
    <CatalogSection
      section="DIETETIQUE"
      title="Diététique"
      basePath="/dietetique"
      searchParams={searchParams}
    />
  );
}
