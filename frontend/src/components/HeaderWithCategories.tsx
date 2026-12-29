import Header from "@/components/Header";
import { getCategories, type Category } from "@/lib/api";

export default async function HeaderWithCategories() {
  let categories: Category[] = [];

  try {
    categories = await getCategories();
  } catch {
    categories = [];
  }

  return <Header categories={categories} />;
}
