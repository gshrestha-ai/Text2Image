import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { 
  ArrowLeft, 
  Download, 
  Share2, 
  Trash2, 
  Loader2, 
  Copy, 
  Twitter, 
  Linkedin,
  Facebook,
  Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function ImageDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [image, setImage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchImage = async () => {
      try {
        const response = await axios.get(`${API}/images/${id}`);
        setImage(response.data);
      } catch (error) {
        console.error("Failed to fetch image:", error);
        toast.error("Image not found");
        navigate("/gallery");
      } finally {
        setIsLoading(false);
      }
    };

    fetchImage();
  }, [id, navigate]);

  const handleDownload = async () => {
    if (!image) return;

    try {
      // Create canvas to overlay text on image
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      
      // Load the image
      const img = new Image();
      img.crossOrigin = "anonymous";
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = `data:image/png;base64,${image.image_base64}`;
      });

      // Set canvas size to image size
      canvas.width = img.width;
      canvas.height = img.height;

      // Draw the image
      ctx.drawImage(img, 0, 0);

      // Add semi-transparent overlay at bottom for text readability
      const overlayHeight = canvas.height * 0.35;
      const gradient = ctx.createLinearGradient(0, canvas.height - overlayHeight, 0, canvas.height);
      gradient.addColorStop(0, "rgba(0, 0, 0, 0)");
      gradient.addColorStop(0.3, "rgba(0, 0, 0, 0.4)");
      gradient.addColorStop(1, "rgba(0, 0, 0, 0.7)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, canvas.height - overlayHeight, canvas.width, overlayHeight);

      // Configure text styling
      const fontSize = Math.max(32, Math.min(64, canvas.width / 20));
      ctx.font = `600 ${fontSize}px 'Playfair Display', Georgia, serif`;
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Word wrap the message
      const maxWidth = canvas.width * 0.85;
      const words = image.message.split(" ");
      const lines = [];
      let currentLine = "";

      for (const word of words) {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = testLine;
        }
      }
      if (currentLine) lines.push(currentLine);

      // Draw text with shadow
      const lineHeight = fontSize * 1.3;
      const totalTextHeight = lines.length * lineHeight;
      const startY = canvas.height - (overlayHeight * 0.5) - (totalTextHeight / 2) + (lineHeight / 2);

      ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;

      lines.forEach((line, index) => {
        const y = startY + (index * lineHeight);
        ctx.fillText(`"${line}"`, canvas.width / 2, y);
      });

      // Download the final image
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `inspire-${image.id.slice(0, 8)}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Image with text overlay downloaded!");
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download image");
    }
  };

  const handleCopyLink = async () => {
    const shareUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error("Failed to copy link");
    }
  };

  const handleShare = (platform) => {
    const shareUrl = encodeURIComponent(window.location.href);
    const shareText = encodeURIComponent(image?.message || "Check out this inspirational image!");
    
    const urls = {
      twitter: `https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`,
    };

    window.open(urls[platform], "_blank", "width=600,height=400");
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${API}/images/${id}`);
      toast.success("Image deleted");
      navigate("/gallery");
    } catch (error) {
      toast.error("Failed to delete image");
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <main className="pt-20 min-h-screen" data-testid="image-detail-loading">
        <div className="flex flex-col items-center justify-center py-24">
          <Loader2 className="w-10 h-10 text-[#2E4F4F] animate-spin mb-4" />
          <p className="font-body text-[#7D8484]">Loading image...</p>
        </div>
      </main>
    );
  }

  if (!image) return null;

  return (
    <main className="pt-20 min-h-screen" data-testid="image-detail-page">
      <div className="px-6 md:px-12 lg:px-24 py-12">
        {/* Back Button */}
        <Link
          to="/gallery"
          className="inline-flex items-center gap-2 text-[#7D8484] hover:text-[#2E4F4F] font-body mb-8 transition-colors duration-200"
          data-testid="back-to-gallery"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Gallery
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image with Text Overlay Preview */}
          <div className="animate-fade-in-up">
            <div className="rounded-2xl overflow-hidden shadow-float bg-white relative">
              <img
                src={`data:image/png;base64,${image.image_base64}`}
                alt={image.message}
                className="w-full h-auto"
                data-testid="detail-image"
              />
              {/* Text Overlay Preview */}
              <div className="absolute inset-0 flex items-end">
                <div className="w-full bg-gradient-to-t from-black/70 via-black/40 to-transparent p-8 pt-24">
                  <p 
                    className="font-heading text-white text-xl sm:text-2xl md:text-3xl text-center leading-relaxed drop-shadow-lg"
                    style={{ textShadow: "2px 2px 8px rgba(0,0,0,0.5)" }}
                    data-testid="overlay-text"
                  >
                    "{image.message}"
                  </p>
                </div>
              </div>
            </div>
            <p className="text-sm text-[#7D8484] mt-3 text-center font-body">
              Preview with text overlay • Download includes the exact message
            </p>
          </div>

          {/* Details */}
          <div className="animate-fade-in-up stagger-2">
            {/* Message */}
            <div className="relative mb-8">
              <div className="quote-decoration">
                <p className="font-heading text-2xl sm:text-3xl text-[#2C3333] leading-relaxed pl-6" data-testid="detail-message">
                  {image.message}
                </p>
              </div>
            </div>

            {/* Metadata */}
            <div className="mb-8">
              <p className="font-body text-sm text-[#7D8484]">
                Created on {formatDate(image.created_at)}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4">
              <Button
                onClick={handleDownload}
                className="btn-pill bg-[#2E4F4F] hover:bg-[#2C3333] text-white"
                data-testid="download-button"
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="btn-pill border-[#E2E0D9] text-[#2E4F4F] hover:bg-[#F0EFEB]"
                    data-testid="share-button"
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  <DropdownMenuItem onClick={handleCopyLink} data-testid="copy-link-option">
                    {copied ? (
                      <Check className="w-4 h-4 mr-2 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4 mr-2" />
                    )}
                    Copy Link
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleShare("twitter")} data-testid="share-twitter">
                    <Twitter className="w-4 h-4 mr-2" />
                    Twitter
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleShare("linkedin")} data-testid="share-linkedin">
                    <Linkedin className="w-4 h-4 mr-2" />
                    LinkedIn
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleShare("facebook")} data-testid="share-facebook">
                    <Facebook className="w-4 h-4 mr-2" />
                    Facebook
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="btn-pill border-red-200 text-red-600 hover:bg-red-50"
                    data-testid="delete-button"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="font-heading">Delete Image?</AlertDialogTitle>
                    <AlertDialogDescription className="font-body">
                      This action cannot be undone. This will permanently delete your
                      inspirational image.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="font-body">Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDelete}
                      className="bg-red-600 hover:bg-red-700"
                      data-testid="confirm-delete"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>

            {/* Tips */}
            <div className="mt-12 p-6 bg-[#F0EFEB] rounded-xl">
              <h3 className="font-heading text-lg font-semibold text-[#2C3333] mb-3">
                Sharing Tips
              </h3>
              <ul className="font-body text-sm text-[#7D8484] space-y-2">
                <li>• Best for Instagram, LinkedIn, and Twitter posts</li>
                <li>• Add your message as a caption for more engagement</li>
                <li>• Use relevant hashtags to reach more people</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
