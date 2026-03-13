import { useState, useRef, useEffect } from "react";
import { Truck, ChevronDown, MapPin, ExternalLink } from "lucide-react";

const units = [
  {
    id: "rockville",
    name: "Food Truck — Rockville, MD",
    address: "804 Rockville Pike, Rockville, MD 20852",
    menuUrl:
      "https://www.toasttab.com/local/order/fire-pit-brazil-bbq-15205-aylesbury-st",
  },
  {
    id: "ivy-city",
    name: "Ivy City — Washington, DC",
    address: "2000 5th Street NE, Washington, DC",
    menuUrl:
      "https://ivycityfoodworks.com/s/fire-pit-brazilian-bbq/2000-5th-street-northeast-washington/a4b75f0a-6e57-4ff2-a5bb-077932a2600c",
  },
];

const Promotions = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (url: string) => {
    setIsOpen(false);
    window.open(url, "_blank");
  };

  return (
    <section className="py-20 bg-black relative overflow-hidden bg-gradient-to-br from-black via-neutral-900 to-black">
      {/* Animated smoke particles */}
      <div className="absolute inset-0 opacity-20">
        <div
          className="absolute top-10 left-1/4 w-32 h-32 bg-gray-600 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "0s", animationDuration: "4s" }}
        ></div>
        <div
          className="absolute top-32 right-1/3 w-24 h-24 bg-gray-500 rounded-full blur-2xl animate-pulse"
          style={{ animationDelay: "1s", animationDuration: "5s" }}
        ></div>
        <div
          className="absolute bottom-20 left-1/3 w-40 h-40 bg-gray-700 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "2s", animationDuration: "6s" }}
        ></div>
        <div
          className="absolute top-1/2 right-1/4 w-28 h-28 bg-gray-600 rounded-full blur-2xl animate-pulse"
          style={{ animationDelay: "3s", animationDuration: "4.5s" }}
        ></div>
      </div>

      {/* Background watermark */}
      <div className="absolute inset-0 opacity-5">
        <div className="w-full h-full flex items-center justify-center">
          <Truck size={128} className="text-white" />
        </div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
            Delivery
          </h2>
          <p className="font-body text-xl text-white mb-12 opacity-90">
            Enjoy our authentic Brazilian barbecue from the comfort of your home
          </p>

          {/* Dropdown selector card */}
          <div className="flex justify-center mb-12">
            <div className="bg-black/70 p-8 rounded-2xl border border-gray-800 backdrop-blur-sm shadow-2xl max-w-lg w-full">
              <div className="flex justify-center mb-5">
                <div className="w-16 h-16 rounded-full bg-brand-red/20 flex items-center justify-center">
                  <MapPin size={32} className="text-brand-red" />
                </div>
              </div>
              <h3 className="font-display text-2xl font-semibold text-white mb-2">
                Order Now
              </h3>
              <p className="font-body text-gray-400 mb-6 text-sm">
                Select a location to view the digital menu
              </p>

              {/* Dropdown */}
              <div ref={dropdownRef} className="relative">
                <button
                  onClick={() => setIsOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-3 bg-gradient-to-r from-brand-red to-red-700 hover:from-red-700 hover:to-brand-red text-white font-semibold text-lg py-4 px-6 rounded-xl transition-all duration-300 border border-red-800 shadow-lg shadow-red-900/30"
                >
                  <span className="flex items-center gap-2">
                    <Truck size={20} />
                    Select Location
                  </span>
                  <ChevronDown
                    size={20}
                    className={`transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Dropdown menu */}
                {isOpen && (
                  <div className="absolute left-0 right-0 mt-3 bg-neutral-900 border border-gray-700 rounded-xl overflow-hidden shadow-2xl shadow-black/60 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    {units.map((unit) => (
                      <button
                        key={unit.id}
                        onClick={() => handleSelect(unit.menuUrl)}
                        className="w-full text-left px-5 py-4 hover:bg-brand-red/20 transition-colors duration-200 group border-b border-gray-800 last:border-b-0"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-display text-white font-semibold text-base group-hover:text-brand-red transition-colors">
                              {unit.name}
                            </p>
                            <p className="font-body text-gray-400 text-sm mt-0.5">
                              {unit.address}
                            </p>
                          </div>
                          <ExternalLink
                            size={16}
                            className="text-gray-500 group-hover:text-brand-red transition-colors flex-shrink-0 ml-3"
                          />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Divisor */}
      <div className="w-32 h-2 bg-gray-800 mx-auto mt-16 shadow-lg" />
    </section>
  );
};

export default Promotions;
