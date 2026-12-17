import Image from "next/image";

type Style = {
  id: string;
  thumbnail?: string;
} & ({ name: string; image: string } | { label: string; studioAlcove: string });

export function StyleSelector<T extends Style>({ options, value, onSelect }: {
  options: readonly T[];
  value?: string;
  onSelect: (option: T) => void;
}) {
  return (
    <fieldset className="mt-3 min-w-0">
      <legend className="text-[13px] font-light text-[#47423a]">Style</legend>
      <div className="mt-1.5 grid grid-cols-4 gap-2">
        {options.map((option) => {
          const selected = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(option)}
              className="group min-w-0 rounded-md text-[11px] leading-tight text-[#47423a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f4170] sm:text-xs"
            >
              <Image
                src={option.thumbnail ?? ("image" in option ? option.image : option.studioAlcove)}
                width={224}
                height={112}
                sizes="(max-width: 575px) 22vw, 128px"
                alt=""
                className={`mb-1.5 aspect-[2/1] w-full rounded-md object-cover ring-offset-2 ring-offset-[#faf7f1] ${selected ? "ring-2 ring-[#2f4170]" : "ring-1 ring-[#1b1915]/15 group-hover:ring-[#a79a86]"}`}
              />
              <span className={selected ? "font-medium text-[#2f4170]" : undefined}>
                {"name" in option ? option.name : option.label}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
