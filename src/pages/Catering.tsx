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
import { ChevronDown, Truck } from "lucide-react";

const CateringPage = () => {
  const menuLocations = [
    { name: "Food-Truck Location", url: "/golder-arcade.png" },
  ];

  const { toast } = useToast();
  const [serviceType, setServiceType] = useState<"on-site" | "pickup" | "delivery">("on-site");
  const [people, setPeople] = useState<string>("1-9");
  const [customPeopleCount, setCustomPeopleCount] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  
  // Package selection states
  const [selectedPackage, setSelectedPackage] = useState<string>("");
  const [selectedMeat, setSelectedMeat] = useState<string>("");
  const [selectedSides, setSelectedSides] = useState<string[]>([]);
  
  // Multiple packages cart
  const [packageCart, setPackageCart] = useState<Array<{
    id: string;
    packageId: string;
    packageName: string;
    packageDescription: string;
    meat?: string;
    sides?: string[];
    quantity: number;
    pricePerPerson?: string;
  }>>([]);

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
        { name: "Brazilian Style BBQ skewers", price: "$18" },
        { name: "Beef sirloin steak", price: "$18" },
        { name: "Chicken", price: "$16.50" }
      ]
    },
    {
      id: "fire",
      name: "FIRE PACKAGE",
      description: "$21.90 (per person)",
      meats: ["Chicken", "Pork Ribs", "Brazilian Style BBQ skewers", "Beef sirloin steak"],
      sides: 3
    },
    {
      id: "explosion",
      name: "EXPLOSION PACKAGE",
      description: "$23.50 (per person)",
      meats: ["Brazilian Style BBQ skewers", "Beef sirloin steak"],
      sides: 3
    }
  ];

  const sideDishes = [
    "White Rice",
    "Black Beans", 
    "Vinaigrette Salad",
    "Potato Salad",
    "Farofa",
    "French Fries",
    "Pit Balls"
  ];

  // Functions to manage package cart
  const addToCart = () => {
    const pkg = packages.find(p => p.id === selectedPackage);
    if (!pkg) return;

    // Validation
    const isFlameValid = selectedPackage !== "flame" || selectedMeat;
    const isFireValid = selectedPackage !== "fire" || (selectedMeat && selectedSides.length === 3);
    const isExplosionValid = selectedPackage !== "explosion" || selectedSides.length === 3;

    if (!isFlameValid || !isFireValid || !isExplosionValid) {
      toast({
        title: "Incomplete selection",
        description: "Please complete all required selections for this package.",
        variant: "destructive"
      });
      return;
    }

    // Get price for FLAME package
    let pricePerPerson = pkg.description;
    if (pkg.id === "flame" && selectedMeat) {
      const option = pkg.options.find(opt => opt.name === selectedMeat);
      pricePerPerson = option?.price || "";
    }

    const newItem = {
      id: Date.now().toString(),
      packageId: pkg.id,
      packageName: pkg.name,
      packageDescription: pkg.description,
      meat: selectedMeat || undefined,
      sides: selectedSides.length > 0 ? [...selectedSides] : undefined,
      quantity: 1,
      pricePerPerson
    };

    setPackageCart(prev => [...prev, newItem]);
    
    // Reset selection
    setSelectedPackage("");
    setSelectedMeat("");
    setSelectedSides([]);
    
    toast({
      title: "Package added!",
      description: "You can add more packages or continue with your order."
    });
  };

  const removeFromCart = (id: string) => {
    setPackageCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity < 1) {
      removeFromCart(id);
      return;
    }
    setPackageCart(prev =>
      prev.map(item => item.id === id ? { ...item, quantity: newQuantity } : item)
    );
  };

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

  const recipient = {
    name: "Guilherme Gonzales",
    email: "contactcateringfirepit@gmail.com",
  };

  const webhookUrl =
    "https://n8n.effic.site/webhook/7f94bb99-b9f6-4d14-9ec1-a53b55642334";
  const emailBackupUrl = `https://formsubmit.co/ajax/${recipient.email}`;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget as HTMLFormElement;
    const form = new FormData(formEl);

    const raw = Object.fromEntries(form.entries());
    const date = String(raw.date || "");
    const time = String(raw.time || "");
    const eventDateTime = date && time ? new Date(`${date}T${time}:00`).toISOString() : undefined;

    const formattedCart = packageCart.length
      ? packageCart
          .map((item, index) => {
            const selectedSidesText =
              item.sides && item.sides.length > 0
                ? item.sides.join(", ")
                : "Not selected";
            return [
              `${index + 1}. ${item.packageName} x${item.quantity}`,
              `   Meat: ${item.meat || "Not selected"}`,
              `   Sides: ${selectedSidesText}`,
              `   Price: ${item.pricePerPerson || item.packageDescription}`,
            ].join("\n");
          })
          .join("\n\n")
      : "No package selected";

    const payload = {
      fullName: raw.fullName || "",
      email: raw.email || "",
      phone: raw.phone || "",
      date,
      time,
      eventDateTime,
      people: customPeopleCount,
      serviceType: raw.serviceType || serviceType,
      address: raw.address || "",
      // Package information
      packageCart: packageCart,
      totalPackages: packageCart.reduce((sum, item) => sum + item.quantity, 0),
      selectedPackage: selectedPackage || "",
      selectedMeat: selectedMeat || "",
      selectedSides: selectedSides.join(", ") || "",
      orderDetails: raw.orderDetails || "",
      restrictions: raw.restrictions || "",
      notes: raw.notes || "",
      recipientName: recipient.name,
      recipientEmail: recipient.email,
      meta: { submittedAt: new Date().toISOString(), path: window.location.pathname },
    };

    const emailMessage = [
      "New catering request",
      `Recipient: ${recipient.name} <${recipient.email}>`,
      "",
      `Full Name: ${payload.fullName}`,
      `Email: ${payload.email}`,
      `Phone: ${payload.phone}`,
      `Date: ${payload.date}`,
      `Time: ${payload.time}`,
      `Event DateTime (ISO): ${payload.eventDateTime || "N/A"}`,
      `People: ${payload.people || "N/A"}`,
      `Service Type: ${payload.serviceType}`,
      `Address: ${payload.address || "N/A"}`,
      "",
      "Packages:",
      formattedCart,
      "",
      `Order Details: ${payload.orderDetails || "N/A"}`,
      `Restrictions: ${payload.restrictions || "N/A"}`,
      `Notes: ${payload.notes || "N/A"}`,
      "",
      `Submitted At: ${payload.meta.submittedAt}`,
      `Path: ${payload.meta.path}`,
    ].join("\n");

    try {
      setSubmitting(true);
      const [webhookResult, emailResult] = await Promise.allSettled([
        fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
          mode: "cors",
        }),
        fetch(emailBackupUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name: payload.fullName,
            email: payload.email,
            _subject: `New Catering Request - ${payload.fullName || "Website Form"}`,
            _captcha: "false",
            message: emailMessage,
          }),
          mode: "cors",
        }),
      ]);

      const webhookOk =
        webhookResult.status === "fulfilled" && webhookResult.value.ok;
      const emailOk = emailResult.status === "fulfilled" && emailResult.value.ok;

      if (!webhookOk && !emailOk) {
        throw new Error("Both delivery channels failed.");
      }

      toast({
        title: "Request sent",
        description: "We'll get back to you shortly.",
      });
      formEl.reset();
      setServiceType("on-site");
      setPeople("1-9");
      setCustomPeopleCount("");
      setSelectedPackage("");
      setSelectedMeat("");
      setSelectedSides([]);
      setPackageCart([]);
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
                <div className="space-y-2">
                  <Input
                    type="number"
                    min={serviceType === "on-site" ? "20" : "10"}
                    max="200"
                    value={customPeopleCount}
                    onChange={(e) => setCustomPeopleCount(e.target.value)}
                    placeholder={serviceType === "on-site" 
                      ? "Enter number of people (minimum 20)" 
                      : "Enter exact number of people (minimum 10)"
                    }
                    required
                    className="bg-neutral-900 border-neutral-700 text-white placeholder:text-neutral-400"
                  />
                  <p className="text-xs text-gray-400">
                    {serviceType === "on-site" 
                      ? "For on-site experience: minimum 20, maximum 200 people"
                      : "For pickup/delivery: minimum 10 people"
                    }
                  </p>
                </div>
              </div>

              {/* Row: Service Type Selection */}
              <div className="space-y-3">
                <Label>
                  Choose Your Service Type<span className="text-red-500">*</span>
                </Label>
                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 text-sm text-gray-200 cursor-pointer">
                    <input 
                      type="radio" 
                      name="serviceType" 
                      value="on-site" 
                      checked={serviceType === "on-site"} 
                      onChange={() => setServiceType("on-site")} 
                      required 
                      className="text-red-600 focus:ring-red-500"
                    />
                    On-site Experience
                  </label>
                  <label className="flex items-center gap-2 text-sm text-gray-200 cursor-pointer">
                    <input 
                      type="radio" 
                      name="serviceType" 
                      value="pickup" 
                      checked={serviceType === "pickup"} 
                      onChange={() => setServiceType("pickup")} 
                      required 
                      className="text-red-600 focus:ring-red-500"
                    />
                    Pickup
                  </label>
                  <label className="flex items-center gap-2 text-sm text-gray-200 cursor-pointer">
                    <input 
                      type="radio" 
                      name="serviceType" 
                      value="delivery" 
                      checked={serviceType === "delivery"} 
                      onChange={() => setServiceType("delivery")} 
                      required 
                      className="text-red-600 focus:ring-red-500"
                    />
                    Delivery
                  </label>
                </div>
              </div>

              {/* Package Selection - Show for pickup and delivery */}
              {(serviceType === "pickup" || serviceType === "delivery") && (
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
                    
                    {/* Add to Cart Button */}
                    {selectedPackage && (
                      <div className="mt-4 p-3 bg-neutral-700 rounded-lg">
                        <h5 className="text-white font-semibold text-sm mb-2">Current Selection:</h5>
                        <div className="text-gray-300 text-xs space-y-1 mb-3">
                          <p><strong>Package:</strong> {packages.find(p => p.id === selectedPackage)?.name}</p>
                          {selectedMeat && <p><strong>Meat:</strong> {selectedMeat}</p>}
                          {selectedSides.length > 0 && (
                            <p><strong>Sides:</strong> {selectedSides.join(", ")}</p>
                          )}
                        </div>
                        <Button
                          type="button"
                          onClick={addToCart}
                          className="w-full bg-green-600 hover:bg-green-700 text-white"
                        >
                          + Add Package to Order
                        </Button>
                      </div>
                    )}

                    {/* Shopping Cart */}
                    {packageCart.length > 0 && (
                      <div className="mt-4 p-4 bg-neutral-700/50 border border-green-600 rounded-lg">
                        <h5 className="text-green-400 font-semibold text-sm mb-3 flex items-center justify-between">
                          <span>📦 Your Order ({packageCart.length} package{packageCart.length !== 1 ? 's' : ''})</span>
                        </h5>
                        <div className="space-y-3">
                          {packageCart.map((item) => (
                            <div key={item.id} className="bg-neutral-800 border border-neutral-600 rounded-lg p-3">
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                  <h6 className="text-white font-medium text-sm">{item.packageName}</h6>
                                  {item.pricePerPerson && (
                                    <p className="text-gray-400 text-xs">{item.pricePerPerson}</p>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeFromCart(item.id)}
                                  className="text-red-400 hover:text-red-300 text-xs ml-2"
                                >
                                  ✕ Remove
                                </button>
                              </div>
                              
                              {item.meat && (
                                <p className="text-gray-300 text-xs mb-1">
                                  <strong>Meat:</strong> {item.meat}
                                </p>
                              )}
                              {item.sides && item.sides.length > 0 && (
                                <p className="text-gray-300 text-xs mb-2">
                                  <strong>Sides:</strong> {item.sides.join(", ")}
                                </p>
                              )}
                              
                              <div className="flex items-center justify-between mt-2 pt-2 border-t border-neutral-600">
                                <span className="text-gray-400 text-xs">Quantity:</span>
                                <div className="flex items-center space-x-2">
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                    className="w-7 h-7 bg-neutral-600 hover:bg-neutral-500 text-white rounded flex items-center justify-center text-sm font-bold"
                                  >
                                    −
                                  </button>
                                  <span className="text-white text-sm font-semibold w-8 text-center">{item.quantity}</span>
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                    className="w-7 h-7 bg-neutral-600 hover:bg-neutral-500 text-white rounded flex items-center justify-center text-sm font-bold"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        <p className="text-green-300 text-xs mt-3 italic">
                          💡 You can add more packages or continue to checkout
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Row: Address for on-site and delivery */}
              {(serviceType === "on-site" || serviceType === "delivery") && (
                <div className="space-y-3">
                  <Label htmlFor="address">
                    {serviceType === "on-site" 
                      ? "Event address for on-site experience" 
                      : "Delivery address"
                    }<span className="text-red-500">*</span>
                  </Label>
                  <Input 
                    id="address" 
                    name="address" 
                    placeholder={serviceType === "on-site" 
                      ? "Enter your event address…" 
                      : "Enter your delivery address…"
                    }
                    required={serviceType === "on-site" || serviceType === "delivery"} 
                    className="bg-neutral-900 border-neutral-700 text-white placeholder:text-neutral-400" 
                  />

                  {/* Delivery Fee Information - Only for delivery */}
                  {serviceType === "delivery" && (
                    <div className="mt-4 p-4 bg-red-900/20 border border-red-600 rounded-lg">
                      <div className="flex items-start space-x-2 mb-3">
                        <Truck className="h-5 w-5 text-red-400 mt-0.5" />
                        <div>
                          <h5 className="text-red-400 font-semibold text-sm mb-1">Delivery Fee Information</h5>
                          <p className="text-red-300 text-xs mb-3">
                            All catering orders are prepared at our Food Truck location<br />
                            <strong>Reference point:</strong> 804 Rockville Pike, Rockville, MD
                          </p>
                        </div>
                      </div>

                      <div className="bg-neutral-800/80 rounded-lg overflow-hidden">
                        <table className="w-full text-xs">
                          <thead className="bg-neutral-700">
                            <tr>
                              <th className="text-left p-3 text-red-300 font-semibold">Distance from our location</th>
                              <th className="text-right p-3 text-red-300 font-semibold">Delivery Fee</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-700">
                            <tr className="hover:bg-neutral-700/50">
                              <td className="p-3 text-gray-300">Up to 3 miles</td>
                              <td className="p-3 text-right text-green-400 font-semibold">$20</td>
                            </tr>
                            <tr className="hover:bg-neutral-700/50">
                              <td className="p-3 text-gray-300">Between 3 and 10 miles</td>
                              <td className="p-3 text-right text-yellow-400 font-semibold">$40</td>
                            </tr>
                            <tr className="hover:bg-neutral-700/50">
                              <td className="p-3 text-gray-300">Between 10 and 20 miles</td>
                              <td className="p-3 text-right text-orange-400 font-semibold">$50</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      <p className="text-red-300 text-xs mt-3 italic">
                        💡 The delivery fee will be added to your final order total
                      </p>
                    </div>
                  )}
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
