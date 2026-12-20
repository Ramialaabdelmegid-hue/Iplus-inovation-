import { PRODUCT_CATEGORIES } from "@/lib/categories";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function ProductCategorySelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label="Catégorie du produit" className="h-11 rounded-xl">
        <SelectValue placeholder="Choisir une catégorie *" />
      </SelectTrigger>
      <SelectContent>
        {PRODUCT_CATEGORIES.map((category) => <SelectItem key={category} value={category}>{category}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}