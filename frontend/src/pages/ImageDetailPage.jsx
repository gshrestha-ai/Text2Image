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
  Check,
  Edit3,
  RotateCcw,
  Type,
  Minus,
  Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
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
  const [editableText, setEditableText] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [fontSize, setFontSize] = useState(100); // percentage

  useEffect(() => {
    const fetchImage = async () => {
      try {
        const response = await axios.get(`${API}/images/${id}`);
        setImage(response.data);
        setEditableText(response.data.message);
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

      // Configure text styling - use editable text and fontSize
      const baseFontSize = Math.max(32, Math.min(64, canvas.width / 20));
      const adjustedFontSize = baseFontSize * (fontSize / 100);
      ctx.font = `600 ${adjustedFontSize}px Georgia, serif`;
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Word wrap the editable message
      const maxWidth = canvas.width * 0.85;
      const words = editableText.split(" ");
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
      const lineHeight = adjustedFontSize * 1.3;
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

      // Convert canvas to blob and download
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `inspire-${image.id.slice(0, 8)}.png`;
          link.style.display = "none";
          document.body.appendChild(link);
          link.click();
          
          // Cleanup
          setTimeout(() => {
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
          }, 100);
          
          toast.success("Image downloaded to your device!");
        } else {
          toast.error("Failed to create image");
        }
      }, "image/png");
      
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download image: " + error.message);
    }
  };

  const handleResetText = () => {
    setEditableText(image?.message || "");
    setFontSize(100);
    toast.info("Text reset to original");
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
              {/* Text Overlay Preview - shows editable text */}
              <div className="absolute inset-0 flex items-end">
                <div className="w-full bg-gradient-to-t from-black/70 via-black/40 to-transparent p-8 pt-24">
                  <p 
                    className="font-heading text-white text-center leading-relaxed drop-shadow-lg"
                    style={{ 
                      textShadow: "2px 2px 8px rgba(0,0,0,0.5)",
                      fontSize: `calc(1.25rem * ${fontSize / 100})`,
                    }}
                    data-testid="overlay-text"
                  >
                    "{editableText}"
                  </p>
                </div>
              </div>
            </div>
            <p className="text-sm text-[#7D8484] mt-3 text-center font-body">
              Live preview • Edit the text below
            </p>
          </div>

          {/* Details & Text Editor */}
          <div className="animate-fade-in-up stagger-2">
            {/* Text Editor Section */}
            <div className="bg-white rounded-xl p-6 shadow-soft mb-6" data-testid="text-editor">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Type className="w-5 h-5 text-[#2E4F4F]" />
                  <h3 className="font-heading text-lg font-semibold text-[#2C3333]">
                    Edit Text
                  </h3>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleResetText}
                  className="text-[#7D8484] hover:text-[#2E4F4F]"
                  data-testid="reset-text-button"
                >
                  <RotateCcw className="w-4 h-4 mr-1" />
                  Reset
                </Button>
              </div>
              
              <Textarea
                value={editableText}
                onChange={(e) => setEditableText(e.target.value)}
                placeholder="Enter your inspirational message..."
                className="w-full min-h-[100px] font-body text-base border-[#E2E0D9] focus:border-[#2E4F4F] focus:ring-[#2E4F4F] resize-none mb-4"
                maxLength={300}
                data-testid="edit-text-input"
              />
              
              <div className="flex items-center justify-between text-sm text-[#7D8484] mb-4">
                <span>{editableText.length}/300 characters</span>
                {editableText !== image.message && (
                  <span className="text-[#E07A5F] font-medium flex items-center gap-1">
                    <Edit3 className="w-3 h-3" />
                    Modified
                  </span>
                )}
              </div>

              {/* Font Size Slider */}
              <div className="border-t border-[#E2E0D9] pt-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-body text-[#2C3333]">Font Size</span>
                  <span className="text-sm font-mono text-[#7D8484]">{fontSize}%</span>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 border-[#E2E0D9]"
                    onClick={() => setFontSize(Math.max(50, fontSize - 10))}
                    data-testid="decrease-font"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <Slider
                    value={[fontSize]}
                    onValueChange={(value) => setFontSize(value[0])}
                    min={50}
                    max={150}
                    step={5}
                    className="flex-1"
                    data-testid="font-size-slider"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 border-[#E2E0D9]"
                    onClick={() => setFontSize(Math.min(150, fontSize + 10))}
                    data-testid="increase-font"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Metadata */}
            <div className="mb-6">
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
