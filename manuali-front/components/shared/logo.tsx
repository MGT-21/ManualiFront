import { Amphora } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <div
      aria-label="Manuali Pernambuco – página inicial"
      className={cn(
        "flex h-11 min-w-0 flex-1 items-center gap-2 text-marrom-900 md:flex-none md:gap-2.5 lg:gap-3",
        className
      )}
    >
      <span className="flex size-[34px] flex-none items-center justify-center rounded-full bg-terracota-600 text-white md:size-[38px] lg:size-10">
        <Amphora className="size-6" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-heading text-[19px] font-bold tracking-[-0.01em] md:text-xl lg:text-[22px]">
          Manuali
        </span>
        <span className="mt-[3px] text-[9px] font-bold tracking-[0.08em] opacity-70 lg:text-[10px]">
          PERNAMBUCO
        </span>
      </span>
    </div>
  );
}