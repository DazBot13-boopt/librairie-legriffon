import { CatalogSection } from "@/components/catalog/catalog-section";

export default async function FournituresPage(props: PageProps<"/fournitures">) {
  const searchParams = await props.searchParams;

  return (
    <CatalogSection
      section="FOURNITURES"
      title="Fournitures de bureau"
      basePath="/fournitures"
      searchParams={searchParams}
    />
  );
}
