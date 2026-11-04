import { CatalogSection } from "@/components/catalog/catalog-section";

export default async function LibrairiePage(props: PageProps<"/librairie">) {
  const searchParams = await props.searchParams;

  return (
    <CatalogSection
      section="LIBRAIRIE"
      title="Librairie ésotérique"
      basePath="/librairie"
      showAuthorFilter
      searchParams={searchParams}
    />
  );
}
