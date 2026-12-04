import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Camera01Icon,
  Location01Icon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";

interface GalleryPhoto {
  id: number;
  title: string;
  category: string;
  location: string;
  imageUrl: string;
  badgeClass: string;
  gridClass: string;
}

const galleryPhotos: GalleryPhoto[] = [
  {
    id: 1,
    title: "Winter Blanket & Warmth Drive",
    category: "Winter Relief",
    location: "Kurigram, Bangladesh",
    imageUrl:
      "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=80",
    badgeClass: "bg-note-purple text-foreground",
    gridClass: "md:col-span-2 md:row-span-2 h-72 md:h-[440px]",
  },
  {
    id: 2,
    title: "Youth Reforestation Campaign",
    category: "Tree Plantation",
    location: "Keraniganj, Dhaka",
    imageUrl:
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1000&q=80",
    badgeClass: "bg-note-lime text-foreground",
    gridClass: "md:col-span-1 h-64 md:h-[210px]",
  },
  {
    id: 3,
    title: "Riverbank Plastic Cleanup",
    category: "Cleanup Drive",
    location: "Sadarghat, Dhaka",
    imageUrl:
      "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=1000&q=80",
    badgeClass: "bg-note-lime text-foreground",
    gridClass: "md:col-span-1 h-64 md:h-[210px]",
  },
  {
    id: 4,
    title: "Community Hot Meal Distribution",
    category: "Food Distribution",
    location: "Mohammadpur, Dhaka",
    imageUrl:
      "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1000&q=80",
    badgeClass: "bg-note-amber text-foreground",
    gridClass: "md:col-span-1 h-64 md:h-[210px]",
  },
  {
    id: 5,
    title: "Clothes & Essential Supplies Drive",
    category: "Donation",
    location: "Mirpur 10, Dhaka",
    imageUrl:
      "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=1000&q=80",
    badgeClass: "bg-note-peach text-foreground",
    gridClass: "md:col-span-1 h-64 md:h-[210px]",
  },
  {
    id: 6,
    title: "Volunteer Teamwork & Relief Packing",
    category: "Community Care",
    location: "Sylhet Sadar, Sylhet",
    imageUrl:
      "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1200&q=80",
    badgeClass: "bg-brand text-black",
    gridClass: "md:col-span-2 h-64 md:h-[240px]",
  },
  {
    id: 7,
    title: "Coastal Beach Clean Initiative",
    category: "Cleanup Drive",
    location: "Cox's Bazar",
    imageUrl:
      "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=1200&q=80",
    badgeClass: "bg-note-purple text-foreground",
    gridClass: "md:col-span-2 h-64 md:h-[240px]",
  },
];

export default function GallerySection() {
  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mx-auto text-center mb-12 md:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand/20 text-foreground text-xs font-semibold mb-4">
            <HugeiconsIcon icon={Camera01Icon} size={15} />
            <span>Moments of Impact</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Community Service Gallery
          </h2>
          <p className="mt-3 text-muted-foreground text-base sm:text-lg">
            Glimpses from our volunteer drives, relief campaigns, and
            grassroots initiatives across Bangladesh.
          </p>
        </div>

        {/* Bento Photo Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {galleryPhotos.map((photo) => (
            <div
              key={photo.id}
              className={`group relative overflow-hidden rounded-3xl border border-border bg-card shadow-sm ${photo.gridClass}`}
            >
              <Image
                src={photo.imageUrl}
                alt={photo.title}
                width={1000}
                height={700}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />

              {/* Dark Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent opacity-85 group-hover:opacity-95 transition-opacity duration-300" />

              {/* Top Category Pill */}
              <span
                className={`absolute top-4 left-4 px-3.5 py-1 rounded-full text-xs font-bold shadow-sm ${photo.badgeClass}`}
              >
                {photo.category}
              </span>

              {/* Bottom Caption */}
              <div className="absolute bottom-0 left-0 right-0 p-5 text-white translate-y-1 group-hover:translate-y-0 transition-transform duration-300">
                <h3 className="text-lg sm:text-xl font-bold leading-snug">
                  {photo.title}
                </h3>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-white/80">
                  <HugeiconsIcon icon={Location01Icon} size={14} />
                  <span>{photo.location}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Caption Bar */}
        <div className="mt-8 flex items-center justify-center gap-2 text-xs sm:text-sm text-muted-foreground">
          <HugeiconsIcon icon={SparklesIcon} size={16} className="text-primary" />
          <span>
            Every photograph reflects real hours contributed by local volunteers.
          </span>
        </div>
      </div>
    </section>
  );
}