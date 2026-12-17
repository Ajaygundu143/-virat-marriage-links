import type { SearchFilters } from '../types';
import { RELIGIONS } from '../utils/validation';

interface HeroSectionProps {
  filters: SearchFilters;
  onChangeFilters: (next: SearchFilters) => void;
  onSearchSubmit: () => void;
  onFreeRegister: () => void;
}

export function HeroSection({
  filters,
  onChangeFilters,
  onSearchSubmit,
  onFreeRegister,
}: HeroSectionProps) {
  return (
    <section className="relative bg-[#FAF6EE]">
      {/* Deep Maroon Hero Backdrop with Golden Arch */}
      <div className="bg-[#5E0F1F] pt-8 sm:pt-12 pb-24 sm:pb-28 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="relative mx-auto px-5 sm:px-12 pt-14 sm:pt-20 pb-10 sm:pb-12 border border-[#C49A3B]/70 rounded-t-[260px] text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 border border-[#C49A3B]/45 rounded-t-[250px]"
            />
            <div className="relative z-10 max-w-2xl mx-auto">
              <p className="text-xs sm:text-sm font-medium tracking-wide text-[#F5D98B] mb-3">
                Siddipet &amp; Telangana · Free Registration · +91 7569396550
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#F5D98B] leading-[1.12] text-balance">
                Find Your Perfect Life Partner
              </h1>
              <p className="mt-4 text-sm sm:text-base text-[#F8EFE2]/90 leading-relaxed max-w-xl mx-auto">
                Verified profiles. Family-first introductions. Privacy you control.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onFreeRegister}
                  className="px-6 py-2.5 rounded-md bg-[#C49A3B] text-[#2A181B] text-sm font-semibold hover:bg-[#D8B45A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Free Registration
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overlapping Search Card (Wireframe Match) */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-14 sm:-mt-16 relative z-20">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit();
          }}
          className="bg-white rounded-xl border border-[#E8DEC8] shadow-md p-5 sm:p-7"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-3">
              <label
                htmlFor="hero-looking-for"
                className="block text-xs font-semibold text-[#5C4448] mb-1.5"
              >
                I&apos;m looking for
              </label>
              <select
                id="hero-looking-for"
                value={filters.lookingFor}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    lookingFor: e.target.value as SearchFilters['lookingFor'],
                  })
                }
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm text-[#2A181B] focus:outline-none focus:border-[#C49A3B]"
              >
                <option value="Bride">Bride</option>
                <option value="Groom">Groom</option>
                <option value="Any">Anyone</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="hero-age-from"
                className="block text-xs font-semibold text-[#5C4448] mb-1.5"
              >
                Age from
              </label>
              <input
                id="hero-age-from"
                type="number"
                min={18}
                max={75}
                value={filters.minAge}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    minAge: Math.max(18, Math.min(75, Number(e.target.value) || 18)),
                  })
                }
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm tabular-nums text-[#2A181B] focus:outline-none focus:border-[#C49A3B]"
              />
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="hero-age-to"
                className="block text-xs font-semibold text-[#5C4448] mb-1.5"
              >
                to
              </label>
              <input
                id="hero-age-to"
                type="number"
                min={18}
                max={75}
                value={filters.maxAge}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    maxAge: Math.max(18, Math.min(75, Number(e.target.value) || 35)),
                  })
                }
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm tabular-nums text-[#2A181B] focus:outline-none focus:border-[#C49A3B]"
              />
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="hero-religion"
                className="block text-xs font-semibold text-[#5C4448] mb-1.5"
              >
                Religion
              </label>
              <select
                id="hero-religion"
                value={filters.religion}
                onChange={(e) =>
                  onChangeFilters({ ...filters, religion: e.target.value })
                }
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm text-[#2A181B] focus:outline-none focus:border-[#C49A3B]"
              >
                <option value="Any">Any</option>
                {RELIGIONS.map((rel) => (
                  <option key={rel} value={rel}>
                    {rel}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label
                htmlFor="hero-city"
                className="block text-xs font-semibold text-[#5C4448] mb-1.5"
              >
                City or state
              </label>
              <input
                id="hero-city"
                type="text"
                placeholder="Siddipet, Hyderabad..."
                value={filters.cityOrState}
                onChange={(e) =>
                  onChangeFilters({ ...filters, cityOrState: e.target.value })
                }
                className="w-full h-11 px-3 rounded-lg bg-[#FAF6EE] border border-[#E2D6BE] text-sm text-[#2A181B] placeholder:text-[#8E7A7D] focus:outline-none focus:border-[#C49A3B]"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-[#6B5457]">
              Family-verified matches across Telangana and India.
            </p>
            <button
              type="submit"
              className="w-full sm:w-auto px-7 h-11 rounded-lg bg-[#C49A3B] text-[#2A181B] text-sm font-semibold hover:bg-[#B2882D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Search Partner
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
