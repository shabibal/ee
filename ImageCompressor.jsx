import React, { useState, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Image, Upload, Download, Loader2, CheckCircle2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ImageCompressor() {
  const [originalImage, setOriginalImage] = useState(null);
  const [compressedImage, setCompressedImage] = useState(null);
  const [quality, setQuality] = useState([80]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [stats, setStats] = useState(null);
  const fileInputRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setOriginalImage({
          dataUrl: event.target.result,
          name: file.name,
          size: file.size,
          type: file.type
        });
        setCompressedImage(null);
        setStats(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const compressImage = async () => {
    if (!originalImage) return;

    setIsCompressing(true);

    const img = document.createElement('img');
    img.src = originalImage.dataUrl;

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      // Keep original dimensions
      canvas.width = img.width;
      canvas.height = img.height;

      ctx.drawImage(img, 0, 0);

      // Compress
      const compressedDataUrl = canvas.toDataURL('image/jpeg', quality[0] / 100);
      
      // Calculate new size
      const base64Length = compressedDataUrl.length - 'data:image/jpeg;base64,'.length;
      const newSize = Math.round((base64Length * 3) / 4);

      setCompressedImage({
        dataUrl: compressedDataUrl,
        size: newSize
      });

      setStats({
        originalSize: originalImage.size,
        newSize: newSize,
        reduction: Math.round((1 - newSize / originalImage.size) * 100)
      });

      setIsCompressing(false);
    };
  };

  const downloadImage = () => {
    if (!compressedImage) return;

    const link = document.createElement('a');
    link.download = `compressed_${originalImage.name.replace(/\.[^/.]+$/, '')}.jpg`;
    link.href = compressedImage.dataUrl;
    link.click();
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const reset = () => {
    setOriginalImage(null);
    setCompressedImage(null);
    setStats(null);
    setQuality([80]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <Card className="bg-white/10 backdrop-blur-xl border-white/20 overflow-hidden">
        <CardContent className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600">
              <Image className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">ضغط الصور</h2>
              <p className="text-white/60 text-sm">تقليل حجم الصورة مع الحفاظ على الجودة</p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />

          {!originalImage ? (
            <motion.div
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-white/30 rounded-2xl p-12 text-center cursor-pointer hover:border-emerald-400/50 hover:bg-white/5 transition-all duration-300"
            >
              <Upload className="w-12 h-12 text-white/40 mx-auto mb-4" />
              <p className="text-white/80 text-lg mb-2">اضغط لرفع صورة</p>
              <p className="text-white/40 text-sm">PNG, JPG, WEBP - حتى 10MB</p>
            </motion.div>
          ) : (
            <div className="space-y-6">
              {/* Image Preview */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <p className="text-white/60 text-sm mb-2 text-center">الصورة الأصلية</p>
                  <div className="relative rounded-xl overflow-hidden bg-black/20 aspect-video flex items-center justify-center">
                    <img
                      src={originalImage.dataUrl}
                      alt="Original"
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                  <p className="text-white/50 text-xs mt-2 text-center">
                    {formatSize(originalImage.size)}
                  </p>
                </div>

                <div className="relative">
                  <p className="text-white/60 text-sm mb-2 text-center">الصورة المضغوطة</p>
                  <div className="relative rounded-xl overflow-hidden bg-black/20 aspect-video flex items-center justify-center">
                    {compressedImage ? (
                      <img
                        src={compressedImage.dataUrl}
                        alt="Compressed"
                        className="max-w-full max-h-full object-contain"
                      />
                    ) : (
                      <div className="text-white/30 text-sm">سيظهر هنا بعد الضغط</div>
                    )}
                  </div>
                  {compressedImage && (
                    <p className="text-emerald-400 text-xs mt-2 text-center">
                      {formatSize(compressedImage.size)}
                    </p>
                  )}
                </div>
              </div>

              {/* Quality Slider */}
              <div className="bg-white/5 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-white/80">جودة الضغط</span>
                  <span className="text-emerald-400 font-bold text-xl">{quality[0]}%</span>
                </div>
                <Slider
                  value={quality}
                  onValueChange={setQuality}
                  min={10}
                  max={100}
                  step={5}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-white/40 mt-2">
                  <span>حجم أصغر</span>
                  <span>جودة أعلى</span>
                </div>
              </div>

              {/* Stats */}
              <AnimatePresence>
                {stats && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-xl p-6 border border-white/10"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                      <span className="text-white font-semibold">تم الضغط بنجاح!</span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <p className="text-white/50 text-xs mb-1">الحجم الأصلي</p>
                        <p className="text-white font-semibold">{formatSize(stats.originalSize)}</p>
                      </div>
                      <div>
                        <p className="text-white/50 text-xs mb-1">الحجم الجديد</p>
                        <p className="text-emerald-400 font-semibold">{formatSize(stats.newSize)}</p>
                      </div>
                      <div>
                        <p className="text-white/50 text-xs mb-1">نسبة التقليل</p>
                        <p className="text-emerald-400 font-bold text-lg">{stats.reduction}%</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button
                  onClick={compressImage}
                  disabled={isCompressing}
                  className="flex-1 py-6 text-lg font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 rounded-xl transition-all duration-300"
                >
                  {isCompressing ? (
                    <>
                      <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                      جاري الضغط...
                    </>
                  ) : (
                    <>
                      <Image className="w-5 h-5 ml-2" />
                      ضغط الصورة
                    </>
                  )}
                </Button>

                {compressedImage && (
                  <Button
                    onClick={downloadImage}
                    className="py-6 px-6 bg-white/10 hover:bg-white/20 rounded-xl"
                  >
                    <Download className="w-5 h-5" />
                  </Button>
                )}

                <Button
                  onClick={reset}
                  variant="outline"
                  className="py-6 px-6 border-white/20 text-white hover:bg-white/10 rounded-xl"
                >
                  <Trash2 className="w-5 h-5" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}