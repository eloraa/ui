import { FocusIcon } from 'lucide-react';
import Link from 'next/link';

interface ComponentCardProps {
  id: number;
  title: string;
  slug: string;
  images: string[];
  brand?: { id: number; name: string; image: string | null } | null;
}

export const ComponentCard = ({ title, slug, images, brand }: ComponentCardProps) => {
  return (
    <Link href={`/discover/components/${slug}`} className="group flex flex-col overflow-hidden">
      <div className="aspect-square bg-muted flex items-center justify-center overflow-hidden p-5 rounded-2xl">
        {images[0] ? (
          <img src={images[0]} alt={title} className="size-full object-contain group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <FocusIcon className="size-8 text-muted-foreground/40" />
        )}
      </div>
      <div className="p-3 space-y-1">
        <p className="font-medium truncate">
          {title}
          {brand && brand.image && <img src={brand.image} alt={brand.name} className="size-4.5 rounded object-cover inline-block ml-2 align-sub" />}
        </p>
      </div>
    </Link>
  );
};
