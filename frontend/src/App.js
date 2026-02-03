import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import HomePage from "@/pages/HomePage";
import GalleryPage from "@/pages/GalleryPage";
import ImageDetailPage from "@/pages/ImageDetailPage";
import Navbar from "@/components/Navbar";

function App() {
  return (
    <div className="min-h-screen bg-[#F9F8F6]">
      <div className="noise-overlay" />
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/image/:id" element={<ImageDetailPage />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="bottom-right" richColors />
    </div>
  );
}

export default App;
