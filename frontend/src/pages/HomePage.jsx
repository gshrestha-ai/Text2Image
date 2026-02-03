import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function HomePage() {
  const [message, setMessage] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const navigate = useNavigate();

  const handleGenerate = async () => {
    if (!message.trim()) {
      toast.error("Please enter an inspirational message");
      return;
    }

    setIsGenerating(true);
    toast.info("Creating your inspirational image...", {
      description: "This may take up to 60 seconds",
    });

    try {
      const response = await axios.post(`${API}/images/generate`, {
        message: message.trim(),
      });

      toast.success("Image created successfully!");
      navigate(`/image/${response.data.id}`);
    } catch (error) {
      console.error("Generation error:", error);
      toast.error("Failed to generate image", {
        description: error.response?.data?.detail || "Please try again",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const exampleMessages = [
    "The only way to do great work is to love what you do",
    "Every journey begins with a single step",
    "Be the change you wish to see in the world",
  ];

  return (
    <main className="pt-20 min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <div className="focus-container px-6 md:px-12 lg:px-24 py-16">
        <div className="max-w-2xl mx-auto text-center animate-fade-in-up">
          {/* Heading */}
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#2C3333] tracking-tight mb-6">
            Transform Words Into
            <span className="block text-[#E07A5F]">Visual Inspiration</span>
          </h1>
          
          <p className="font-body text-base sm:text-lg text-[#7D8484] mb-12 max-w-lg mx-auto">
            Create stunning, professional images from your inspirational messages. 
            Perfect for social media, presentations, and motivation.
          </p>

          {/* Generator Form */}
          <div className="bg-white rounded-2xl shadow-float p-8 mb-8 animate-fade-in-up stagger-2" data-testid="generator-form">
            <div className="relative mb-6">
              <Textarea
                placeholder="Enter your inspirational message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full min-h-[120px] text-lg font-body border-0 border-b-2 border-[#E2E0D9] rounded-none bg-transparent resize-none focus:border-[#2E4F4F] focus:ring-0 placeholder:text-[#7D8484]/60"
                maxLength={300}
                disabled={isGenerating}
                data-testid="message-input"
              />
              <span className="absolute bottom-2 right-0 text-xs text-[#7D8484] font-mono">
                {message.length}/300
              </span>
            </div>

            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !message.trim()}
              className="btn-pill w-full bg-[#2E4F4F] hover:bg-[#2C3333] text-white font-body font-medium py-6 text-base"
              data-testid="generate-button"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generating Magic...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Generate Image
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>
          </div>

          {/* Example Messages */}
          <div className="animate-fade-in-up stagger-3">
            <p className="text-sm text-[#7D8484] mb-4 font-body">
              Need inspiration? Try one of these:
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {exampleMessages.map((example, index) => (
                <button
                  key={index}
                  onClick={() => setMessage(example)}
                  disabled={isGenerating}
                  className="px-4 py-2 bg-[#F0EFEB] hover:bg-[#CBE4DE] text-[#2E4F4F] rounded-full text-sm font-body transition-colors duration-200 disabled:opacity-50"
                  data-testid={`example-message-${index}`}
                >
                  "{example.slice(0, 30)}..."
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section className="px-6 md:px-12 lg:px-24 py-16 bg-white/50">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "AI-Powered",
                description: "Professional quality images generated by OpenAI's latest image model",
              },
              {
                title: "Social Ready",
                description: "Optimized for Instagram, LinkedIn, Twitter, and more",
              },
              {
                title: "Save & Share",
                description: "Download your creations or share directly to social media",
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="p-6 rounded-xl bg-white shadow-soft animate-fade-in-up"
                style={{ animationDelay: `${0.1 * (index + 1)}s` }}
              >
                <h3 className="font-heading text-xl font-semibold text-[#2C3333] mb-2">
                  {feature.title}
                </h3>
                <p className="font-body text-[#7D8484]">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
