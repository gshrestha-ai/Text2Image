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
  const handleDownload = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const link = document.createElement("a");
    link.href = `data:image/png;base64,${image.image_base64}`;
    link.download = `inspire-${image.id.slice(0, 8)}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Image downloaded!");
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
      {/* Image Container */}
      <Link to={`/image/${image.id}`} className="block relative">
        <img
          src={`data:image/png;base64,${image.image_base64}`}
          alt={image.message}
          className="w-full h-auto"
          loading="lazy"
        />
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="flex items-center gap-2 text-white">
            <ExternalLink className="w-5 h-5" />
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
