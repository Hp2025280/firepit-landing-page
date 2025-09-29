import { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";

const CateringPage = () => {
  const menuLocations = [
    { name: "Solaire Social Food Hall", url: "/menu-solaire.png" },
    { name: "Food-Truck Location", url: "/golder-arcade.png" },
  ];

  const { toast } = useToast();
  const [serviceType, setServiceType] = useState<"on-site" | "pickup">("on-site");
  const [people, setPeople] = useState<string>("1-9");
  const [customPeopleCount, setCustomPeopleCount] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  
  // Package selection states
  const [selectedPackage, setSelectedPackage] = useState<string>("");
  const [selectedMeat, setSelectedMeat] = useState<string>("");
  const [selectedSides, setSelectedSides] = useState<string[]>([]);

  // Scroll to top when component mounts (fixes mobile navigation issue)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Package options
  const packages = [
    {
      id: "flame",
      name: "FLAME PACKAGE",
      description: "Meat only (no side dishes)",
      options: [
        { name: "Picanha and Beef Ribs", price: "$18" },
        { name: "Chicken and Pork Ribs", price: "$16.50" }
      ]
    },
    {
      id: "fire",
      name: "FIRE PACKAGE",
      description: "$21.90 (per person)",
      meats: ["Chicken or Pork Ribs", "Picanha or Beef Ribs"],
      sides: 3
    },
    {
      id: "explosion",
      name: "EXPLOSION PACKAGE",
      description: "$23.50 (per person)",
      meats: ["Picanha and Beef Ribs"],
      sides: 3
    }
  ];

  const sideDishes = [
    "White Rice",
    "Black Beans", 
    "Vinaigrette",
    "Salad",
    "Potato Salad",
    "Farofa",
    "French Fries",
    "Meatballs"
  ];

  const handleSideSelection = (side: string) => {
    setSelectedSides(prev => {
      if (prev.includes(side)) {
        return prev.filter(s => s !== side);
      } else if (prev.length < 3) {
        return [...prev, side];
      }
      return prev;
    });
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget as HTMLFormElement;
    const form = new FormData(formEl);

    const raw = Object.fromEntries(form.entries());
    const date = String(raw.date || "");
    const time = String(raw.time || "");
    const eventDateTime = date && time ? new Date(`${date}T${time}:00`).toISOString() : undefined;

    const payload = {
      fullName: raw.fullName || "",
      email: raw.email || "",
      phone: raw.phone || "",
      date,
      time,
      eventDateTime,
      people: serviceType === "on-site" ? customPeopleCount : (raw.people || people),
      serviceType: raw.serviceType || serviceType,
      address: raw.address || "",
      // Package information
      selectedPackage: selectedPackage || "",
      selectedMeat: selectedMeat || "",
      selectedSides: selectedSides.join(", ") || "",
      orderDetails: raw.orderDetails || "",
      restrictions: raw.restrictions || "",
      notes: raw.notes || "",
      meta: { submittedAt: new Date().toISOString(), path: window.location.pathname },
    } as const;

    try {
      setSubmitting(true);
      const res = await fetch(
        "https://n8n.effic.site/webhook/7f94bb99-b9f6-4d14-9ec1-a53b55642334",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
          mode: "cors",
        }
      );

      if (!res.ok) throw new Error(`Request failed: ${res.status}`);

      toast({ title: "Request sent", description: "We’ll get back to you shortly." });
      formEl.reset();
      setServiceType("on-site");
      setPeople("1-9");
      setCustomPeopleCount("");
      setSelectedPackage("");
      setSelectedMeat("");
      setSelectedSides([]);
    } catch (err) {
      console.error(err);
      toast({ title: "Submission error", description: "Could not send your request. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Header />

      <main className="container mx-auto px-4 py-[100px]">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Left intro panel */}
          <div className="lg:col-span-1">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">Catering Request</h1>
            <p className="pb-10 text-sm text-gray-300 max-w-xs">
              Please complete the form below to send us a catering request.
            </p>

            <Button
              variant="outline"
              className="border-red-600 text-red-600 hover:bg-red-600 hover:text-white font-semibold text-lg px-8 py-4 rounded-full transition-all duration-300 hover:shadow-2xl transform hover:scale-105"
              size="lg"
              onClick={() => window.open("/Catering-v2.png", "_blank", "noopener,noreferrer")}
            >
              View Catering Options
              <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </div>

          {/* Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6 bg-neutral-900/60 border border-neutral-800 rounded-lg p-5 md:p-6">
              {/* Row: Name */}
              <div className="space-y-2">
                <Label htmlFor="fullName">
                  Full Name<span className="text-red-500">*</span>
                </Label>
                <Input id="fullName" name="fullName" placeholder="Full Name" required className="bg-neutral-900 border-neutral-700 text-white placeholder:text-neutral-400" />
              </div>

              {/* Row: Email */}
              <div className="space-y-2">
                <Label htmlFor="email">
                  Email<span className="text-red-500">*</span>
                </Label>
                <Input id="email" name="email" type="email" placeholder="Email" required className="bg-neutral-900 border-neutral-700 text-white placeholder:text-neutral-400" />
              </div>

              {/* Row: Phone */}
              <div className="space-y-2">
                <Label htmlFor="phone">
                  Phone Number<span className="text-red-500">*</span>
                </Label>
                <Input id="phone" name="phone" inputMode="tel" placeholder="(555) 555-5555" required className="bg-neutral-900 border-neutral-700 text-white placeholder:text-neutral-400" />
              </div>

              {/* Row: Date & Time */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">
                    Date and time you need catering<span className="text-red-500">*</span>
                  </Label>
                  <div className="grid grid-cols-2 gap-3">
                    <Input id="date" name="date" type="date" required className="bg-neutral-900 border-neutral-700 text-white" />
                    <Input id="time" name="time" type="time" required className="bg-neutral-900 border-neutral-700 text-white" />
                  </div>
                </div>
              </div>

              {/* Row: People count */}
              <div className="space-y-3">
                <Label>
                  Number of people you are catering for<span className="text-red-500">*</span>
                </Label>
                {serviceType === "on-site" ? (
                  <div className="space-y-2">
                    <Input
                      type="number"
                      min="20"
                      max="200"
                      value={customPeopleCount}
                      onChange={(e) => setCustomPeopleCount(e.target.value)}
                      placeholder="Enter number of people (20-200)"
                      required
                      className="bg-neutral-900 border-neutral-700 text-white placeholder:text-neutral-400"
                    />
                    <p className="text-xs text-gray-400">For on-site experience: minimum 20, maximum 200 people</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {["1-9", "10-19", "20-29", "30-39", "40-49", "50+"].map((range) => (
                      <label key={range} className="flex items-center gap-2 text-sm text-gray-200">
                        <input type="radio" name="people" value={range} checked={people === range} onChange={(e) => setPeople(e.target.value)} required />
                        <span>{range}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Row: Delivery or pickup */}
              <div className="space-y-3">
                <Label>
                  On-site experience or pickup?<span className="text-red-500">*</span>
                </Label>
                <div className="flex items-center gap-8">
                  <label className="flex items-center gap-2 text-sm text-gray-200">
                    <input type="radio" name="serviceType" value="on-site" checked={serviceType === "on-site"} onChange={() => setServiceType("on-site")} required />
                    On-site Experience
                  </label>
                  <label className="flex items-center gap-2 text-sm text-gray-200">
                    <input type="radio" name="serviceType" value="pickup" checked={serviceType === "pickup"} onChange={() => setServiceType("pickup")} required />
                    Pickup
                  </label>
                </div>
              </div>

              {/* Package Selection - Only show for pickup */}
              {serviceType === "pickup" && (
                <div className="space-y-3">
                  <Label>
                    Choose Your Package<span className="text-red-500">*</span>
                  </Label>
                  <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-4">
                    {/* Package Options */}
                    <div className="space-y-4">
                      {packages.map((pkg) => (
                        <div key={pkg.id} className="border border-neutral-600 rounded-lg p-3">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-base font-semibold text-white">{pkg.name}</h4>
                            <input
                              type="radio"
                              name="package"
                              value={pkg.id}
                              checked={selectedPackage === pkg.id}
                              onChange={(e) => {
                                setSelectedPackage(e.target.value);
                                setSelectedMeat("");
                                setSelectedSides([]);
                              }}
                              className="w-4 h-4 text-red-600 bg-neutral-800 border-neutral-600 focus:ring-red-500"
                            />
                          </div>
                          
                          <p className="text-gray-300 text-sm mb-3">{pkg.description}</p>
                          
                          {pkg.id === "flame" && selectedPackage === "flame" && (
                            <div className="space-y-2">
                              {pkg.options.map((option, index) => (
                                <label key={index} className="flex items-center gap-3 text-white text-sm">
                                  <input
                                    type="radio"
                                    name="flame-meat"
                                    value={option.name}
                                    checked={selectedMeat === option.name}
                                    onChange={(e) => setSelectedMeat(e.target.value)}
                                    className="w-4 h-4 text-red-600 bg-neutral-800 border-neutral-600 focus:ring-red-500"
                                  />
                                  <span>{option.name} — {option.price} (per person)</span>
                                </label>
                              ))}
                            </div>
                          )}
                          
                          {pkg.id === "fire" && selectedPackage === "fire" && (
                            <div className="space-y-3">
                              <div>
                                <h5 className="text-white font-medium text-sm mb-2">Choose your meat:</h5>
                                {pkg.meats.map((meat, index) => (
                                  <label key={index} className="flex items-center gap-3 text-white text-sm mb-1">
                                    <input
                                      type="radio"
                                      name="fire-meat"
                                      value={meat}
                                      checked={selectedMeat === meat}
                                      onChange={(e) => setSelectedMeat(e.target.value)}
                                      className="w-4 h-4 text-red-600 bg-neutral-800 border-neutral-600 focus:ring-red-500"
                                    />
                                    <span>{meat}</span>
                                  </label>
                                ))}
                              </div>
                              
                              <div>
                                <h5 className="text-white font-medium text-sm mb-2">Choose 3 side dishes:</h5>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                  {sideDishes.map((side, index) => (
                                    <label key={index} className="flex items-center gap-2 text-white text-xs">
                                      <input
                                        type="checkbox"
                                        checked={selectedSides.includes(side)}
                                        onChange={() => handleSideSelection(side)}
                                        disabled={!selectedMeat || (selectedSides.length >= 3 && !selectedSides.includes(side))}
                                        className="w-4 h-4 text-red-600 bg-neutral-800 border-neutral-600 focus:ring-red-500 disabled:opacity-50"
                                      />
                                      <span className={selectedSides.includes(side) ? "text-red-400" : ""}>{side}</span>
                                    </label>
                                  ))}
                                </div>
                                <p className="text-xs text-gray-400 mt-2">Selected: {selectedSides.length}/3</p>
                              </div>
                            </div>
                          )}
                          
                          {pkg.id === "explosion" && selectedPackage === "explosion" && (
                            <div className="space-y-3">
                              <div>
                                <h5 className="text-white font-medium text-sm mb-2">Meat included:</h5>
                                <p className="text-gray-300 text-sm">{pkg.meats[0]}</p>
                              </div>
                              
                              <div>
                                <h5 className="text-white font-medium text-sm mb-2">Choose 3 side dishes:</h5>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                  {sideDishes.map((side, index) => (
                                    <label key={index} className="flex items-center gap-2 text-white text-xs">
                                      <input
                                        type="checkbox"
                                        checked={selectedSides.includes(side)}
                                        onChange={() => handleSideSelection(side)}
                                        disabled={selectedSides.length >= 3 && !selectedSides.includes(side)}
                                        className="w-4 h-4 text-red-600 bg-neutral-800 border-neutral-600 focus:ring-red-500 disabled:opacity-50"
                                      />
                                      <span className={selectedSides.includes(side) ? "text-red-400" : ""}>{side}</span>
                                    </label>
                                  ))}
                                </div>
                                <p className="text-xs text-gray-400 mt-2">Selected: {selectedSides.length}/3</p>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    
                    {/* Package Summary */}
                    {selectedPackage && (
                      <div className="mt-4 p-3 bg-neutral-700 rounded-lg">
                        <h5 className="text-white font-semibold text-sm mb-2">Your Selection:</h5>
                        <div className="text-gray-300 text-xs space-y-1">
                          <p><strong>Package:</strong> {packages.find(p => p.id === selectedPackage)?.name}</p>
                          {selectedMeat && <p><strong>Meat:</strong> {selectedMeat}</p>}
                          {selectedSides.length > 0 && (
                            <p><strong>Sides:</strong> {selectedSides.join(", ")}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Row: Address if on-site */}
              {serviceType === "on-site" && (
                <div className="space-y-2">
                  <Label htmlFor="address">
                    If on-site experience, enter the event address<span className="text-red-500">*</span>
                  </Label>
                  <Input id="address" name="address" placeholder="Search for an address…" required={serviceType === "on-site"} className="bg-neutral-900 border-neutral-700 text-white placeholder:text-neutral-400" />
                </div>
              )}

              {/* Row: Order details */}
              <div className="space-y-2">
                <Label htmlFor="orderDetails">What would you like to order?</Label>
                <Textarea id="orderDetails" name="orderDetails" placeholder="Tell us what you have in mind" className="min-h-[100px] bg-neutral-900 border-neutral-700 text-white placeholder:text-neutral-400" />
              </div>

              {/* Row: Restrictions */}
              <div className="space-y-2">
                <Label htmlFor="restrictions">Dietary restrictions or allergies</Label>
                <Textarea id="restrictions" name="restrictions" className="min-h-[80px] bg-neutral-900 border-neutral-700 text-white placeholder:text-neutral-400" />
              </div>

              {/* Row: Additional details */}
              <div className="space-y-2">
                <Label htmlFor="notes">Additional details or special instructions</Label>
                <Textarea id="notes" name="notes" className="min-h-[100px] bg-neutral-900 border-neutral-700 text-white placeholder:text-neutral-400" />
              </div>

              <div className="pt-2">
                <Button type="submit" disabled={submitting} className="w-full bg-brand-red hover:bg-brand-dark-red text-black font-semibold disabled:opacity-60">
                  {submitting ? "Sending…" : "Send Catering Request"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CateringPage;

