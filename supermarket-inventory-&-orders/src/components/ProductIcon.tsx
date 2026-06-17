import {
  Apple,
  Carrot,
  Leaf,
  Banana,
  Milk,
  Egg,
  Wheat,
  Croissant,
  Cookie,
  Fish,
  Beef,
  Utensils,
  Container,
  Package,
  Soup,
  Coffee,
  Sparkles,
  CupSoda
} from 'lucide-react';

interface ProductIconProps {
  name: string;
  className?: string;
}

export default function ProductIcon({ name, className = "h-5 w-5" }: ProductIconProps) {
  switch (name) {
    case 'Apple':
      return <Apple className={`${className} text-red-500`} />;
    case 'Carrot':
      return <Carrot className={`${className} text-orange-500`} />;
    case 'Leaf':
      return <Leaf className={`${className} text-green-500`} />;
    case 'Banana':
      return <Banana className={`${className} text-amber-500`} />;
    case 'Milk':
      return <Milk className={`${className} text-sky-400`} />;
    case 'Cheese':
      return <Container className={`${className} text-yellow-500`} />;
    case 'Egg':
      return <Egg className={`${className} text-amber-600`} />;
    case 'Wheat':
      return <Wheat className={`${className} text-amber-700`} />;
    case 'Croissant':
      return <Croissant className={`${className} text-amber-500`} />;
    case 'Cookie':
      return <Cookie className={`${className} text-amber-800`} />;
    case 'Fish':
      return <Fish className={`${className} text-teal-600`} />;
    case 'Beef':
      return <Beef className={`${className} text-rose-700`} />;
    case 'Utensils':
      return <Utensils className={`${className} text-indigo-500`} />;
    case 'Container':
      return <Container className={`${className} text-purple-600`} />;
    case 'Soup':
      return <Soup className={`${className} text-emerald-600`} />;
    case 'Coffee':
      return <Coffee className={`${className} text-yellow-900`} />;
    case 'Sparkles':
      return <Sparkles className={`${className} text-teal-400`} />;
    case 'CupSoda':
      return <CupSoda className={`${className} text-pink-500`} />;
    default:
      return <Package className={`${className} text-slate-500`} />;
  }
}
