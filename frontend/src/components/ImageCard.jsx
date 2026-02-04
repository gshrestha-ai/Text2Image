import { Link } from "react-router-dom";
import { Download, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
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

export const ImageCard = ({ image, onDelete }) => {
  const handleDownload = async (e) => {
    e.preventDefault();
    e.stopPropagation();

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

      // Configure text styling
      const fontSize = Math.max(32, Math.min(64, canvas.width / 20));
      ctx.font = `600 ${fontSize}px Georgia, serif`;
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
          
          toast.success("Image downloaded!");
        } else {
          toast.error("Failed to create image");
        }
      }, "image/png");
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download");
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div
      className="image-card bg-white rounded-xl overflow-hidden shadow-soft group"
      data-testid={`image-card-${image.id}`}
    >
      {/* Image Container with Text Overlay */}
      <Link to={`/image/${image.id}`} className="block relative">
        <img
          src={`data:image/png;base64,${image.image_base64}`}
          alt={image.message}
          className="w-full h-auto"
          loading="lazy"
        />
        
        {/* Text Overlay */}
        <div className="absolute inset-0 flex items-end pointer-events-none">
          <div className="w-full bg-gradient-to-t from-black/70 via-black/30 to-transparent p-4 pt-16">
            <p 
              className="font-heading text-white text-sm sm:text-base text-center leading-snug drop-shadow-md line-clamp-3"
              style={{ textShadow: "1px 1px 4px rgba(0,0,0,0.5)" }}
            >
              "{image.message}"
            </p>
          </div>
        </div>
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="flex items-center gap-2 text-white bg-black/50 px-4 py-2 rounded-full">
            <ExternalLink className="w-4 h-4" />
            <span className="font-body text-sm font-medium">View Details</span>
          </div>
        </div>
      </Link>

      {/* Card Content */}
      <div className="p-4">
        {/* Message Preview */}
        <p className="font-heading text-base text-[#2C3333] line-clamp-2 mb-3">
          "{image.message}"
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <span className="font-body text-xs text-[#7D8484]">
            {formatDate(image.created_at)}
          </span>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-[#7D8484] hover:text-[#2E4F4F] hover:bg-[#F0EFEB]"
              onClick={handleDownload}
              data-testid={`download-${image.id}`}
            >
              <Download className="w-4 h-4" />
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-[#7D8484] hover:text-red-600 hover:bg-red-50"
                  onClick={(e) => e.stopPropagation()}
                  data-testid={`delete-trigger-${image.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent onClick={(e) => e.stopPropagation()}>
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
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(image.id);
                    }}
                    className="bg-red-600 hover:bg-red-700"
                    data-testid={`confirm-delete-${image.id}`}
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageCard;
