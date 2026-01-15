import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSlider } from "../hooks/useSlider";
import { useTheme } from "../theme/ThemeProvider";

const slides = [
  { image: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=800&q=80", title: "Track Your Finances,", subtitle: "Build Your Future" },
  { image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80", title: "Smart Budgeting,", subtitle: "Better Living" },
  { image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80", title: "Achieve Your Goals,", subtitle: "One Step at a Time" },
];

const SliderSection = () => {
  const { currentSlide, nextSlide, prevSlide, goToSlide } = useSlider(slides, true, 5000);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className={`lg:w-1/2 relative flex flex-col p-6 lg:p-8 ${isDark ? "text-white" : "text-gray-900"} h-96 lg:h-auto`}>
      <h1 className="text-4xl sm:text-5xl font-bold mb-6 z-10 relative">FinanceApp</h1>
      <div
        className="absolute inset-4 bg-cover bg-center opacity-30 z-0 rounded-2xl transition-all duration-500"
        style={{ backgroundImage: `url(${slides[currentSlide].image})` }}
      />
      <div className="flex flex-col justify-center flex-1 relative z-10 text-center px-4 lg:px-6">
        <h2 className="text-2xl sm:text-4xl font-light mb-1">{slides[currentSlide].title}</h2>
        <p className="text-xl sm:text-3xl">{slides[currentSlide].subtitle}</p>
        <div className="flex justify-center items-center gap-4 mt-6">
          <button 
            onClick={prevSlide} 
            className="p-2 sm:p-3 rounded-full bg-white/20 hover:bg-white/30 z-10 transition-colors"
            aria-label="Previous slide"
          >
            <ChevronLeft size={24} />
          </button>
          {slides.map((_, i) => (
            <button 
              key={i} 
              onClick={() => goToSlide(i)} 
              className={`h-2 sm:h-3 rounded-full transition-all ${i === currentSlide ? "w-8 sm:w-10 bg-white" : "w-2 sm:w-3 bg-white/50"}`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
          <button 
            onClick={nextSlide} 
            className="p-2 sm:p-3 rounded-full bg-white/20 hover:bg-white/30 z-10 transition-colors"
            aria-label="Next slide"
          >
            <ChevronRight size={24} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SliderSection;