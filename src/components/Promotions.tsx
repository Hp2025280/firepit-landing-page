import { Button } from "@/components/ui/button";
import { Truck } from "lucide-react";

import { RiBreadLine } from "react-icons/ri";


const Promotions = () => {
  const toastService = {
    name: "Toast",
    icon: RiBreadLine,
    url: "https://www.toasttab.com/local/order/fire-pit-brazil-bbq-15205-aylesbury-st",
    description: "Order directly from our kitchen"
  };

  return (
    <section className="py-20 bg-black relative overflow-hidden bg-gradient-to-br from-black via-neutral-900 to-black">
      {/* Animated smoke particles */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-10 left-1/4 w-32 h-32 bg-gray-600 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '0s', animationDuration: '4s' }}></div>
        <div className="absolute top-32 right-1/3 w-24 h-24 bg-gray-500 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '1s', animationDuration: '5s' }}></div>
        <div className="absolute bottom-20 left-1/3 w-40 h-40 bg-gray-700 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s', animationDuration: '6s' }}></div>
        <div className="absolute top-1/2 right-1/4 w-28 h-28 bg-gray-600 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '3s', animationDuration: '4.5s' }}></div>
      </div>

      {/* Background watermark */}
      <div className="absolute inset-0 opacity-5">
        <div className="w-full h-full flex items-center justify-center">
          <Truck size={128} className="text-white" />
        </div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-8">
            Delivery
          </h2>
          <p className="font-body text-xl text-white mb-12 opacity-90">
            Enjoy our authentic Brazilian barbecue from the comfort of your home
          </p>
          
          <div className="flex justify-center mb-12">
            <div className="bg-black bg-opacity-70 p-8 rounded-lg border border-gray-800 backdrop-blur-sm shadow-2xl max-w-md w-full">
              <div className="flex justify-center mb-4">
                <RiBreadLine size={64} color="white" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-white mb-4">
                {toastService.name}
              </h3>
              <p className="font-body text-gray-300 mb-6">
                {toastService.description}
              </p>
              <Button 
                className="font-body w-full bg-brand-red hover:bg-brand-dark-red text-white font-semibold text-lg py-3 rounded-lg transition-all duration-300 border-2 border-red-800"
                onClick={() => window.open(toastService.url, '_blank')}
              >
                ORDER NOW
              </Button>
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
