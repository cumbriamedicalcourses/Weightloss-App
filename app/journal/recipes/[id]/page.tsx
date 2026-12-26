import { notFound } from "next/navigation";
import { RECIPES, getRecipe } from "@/lib/recipes";
import RecipeView from "./recipe-view";

export function generateStaticParams() {
  return RECIPES.map((r) => ({ id: r.id }));
}

export default async function RecipePage({ params }: PageProps<"/journal/recipes/[id]">) {
  const recipe = getRecipe((await params).id);
  if (!recipe) notFound();
  return <RecipeView id={recipe.id} />;
}
