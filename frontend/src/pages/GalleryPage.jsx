import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Images, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import axios from "axios";
import ImageCard from "@/components/ImageCard";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function GalleryPage() {
  const [images, setImages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchImages = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${API}/images`);
      setImages(response.data);
    } catch (error) {
      console.error("Failed to fetch images:", error);
      toast.error("Failed to load gallery");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const handleDelete = async (imageId) => {
    try {
      await axios.delete(`${API}/images/${imageId}`);
      setImages(images.filter((img) => img.id !== imageId));
      toast.success("Image deleted");
    } catch (error) {
      toast.error("Failed to delete image");
    }
  };

  return (
    <main className="pt-20 min-h-screen" data-testid="gallery-page">
      <div className="px-6 md:px-12 lg:px-24 py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#2C3333] tracking-tight mb-2">
              Your Gallery
            </h1>
            <p className="font-body text-[#7D8484]">
              {images.length} inspirational {images.length === 1 ? "image" : "images"} created
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Button
              onClick={fetchImages}
              variant="outline"
              className="btn-pill border-[#E2E0D9] text-[#2E4F4F] hover:bg-[#F0EFEB]"
              disabled={isLoading}
              data-testid="refresh-button"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Link to="/">
              <Button
                className="btn-pill bg-[#2E4F4F] hover:bg-[#2C3333] text-white"
                data-testid="create-new-button"
              >
                Create New
              </Button>
            </Link>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-24" data-testid="loading-state">
            <Loader2 className="w-10 h-10 text-[#2E4F4F] animate-spin mb-4" />
            <p className="font-body text-[#7D8484]">Loading your gallery...</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && images.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center" data-testid="empty-state">
            <div className="w-20 h-20 rounded-full bg-[#F0EFEB] flex items-center justify-center mb-6">
              <Images className="w-10 h-10 text-[#7D8484]" />
            </div>
            <h2 className="font-heading text-2xl font-semibold text-[#2C3333] mb-2">
              No images yet
            </h2>
            <p className="font-body text-[#7D8484] mb-6 max-w-md">
              Start creating inspirational images to build your gallery
            </p>
            <Link to="/">
              <Button className="btn-pill bg-[#E07A5F] hover:bg-[#d86d52] text-white">
                Create Your First Image
              </Button>
            </Link>
          </div>
        )}

        {/* Gallery Grid */}
        {!isLoading && images.length > 0 && (
          <div className="masonry-grid" data-testid="gallery-grid">
            {images.map((image, index) => (
              <div
                key={image.id}
                className="masonry-item animate-fade-in-up"
                style={{ animationDelay: `${0.05 * index}s` }}
              >
                <ImageCard image={image} onDelete={handleDelete} />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
