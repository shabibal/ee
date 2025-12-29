import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Link2, Loader2, Play, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const platforms = [
  { name: 'YouTube', color: 'bg-red-500', icon: '▶' },
  { name: 'TikTok', color: 'bg-black', icon: '♪' },
  { name: 'Instagram', color: 'bg-gradient-to-r from-purple-500 to-pink-500', icon: '◎' },
  { name: 'Twitter/X', color: 'bg-slate-800', icon: '𝕏' },
  { name: 'Facebook', color: 'bg-blue-600', icon: 'f' },
];

export default function VideoDownloader() {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const detectPlatform = (inputUrl) => {
    if (inputUrl.includes('youtube.com') || inputUrl.includes('youtu.be')) return 'YouTube';
    if (inputUrl.includes('tiktok.com')) return 'TikTok';
    if (inputUrl.includes('instagram.com')) return 'Instagram';
    if (inputUrl.includes('twitter.com') || inputUrl.includes('x.com')) return 'Twitter/X';
    if (inputUrl.includes('facebook.com') || inputUrl.includes('fb.watch')) return 'Facebook';
    return null;
  };

  const handleDownload = async () => {
    if (!url.trim()) {
      setError('الرجاء إدخال رابط الفيديو');
      return;
    }

    const platform = detectPlatform(url);
    if (!platform) {
      setError('المنصة غير مدعومة. جرب يوتيوب، تيك توك، انستغرام، تويتر، أو فيسبوك');
      return;
    }

    setIsLoading(true);
    setError('');
    setResult(null);

    // Simulate processing
    setTimeout(() => {
      setIsLoading(false);
      setResult({
        platform,
        message: 'لتفعيل التنزيل الفعلي، يرجى تفعيل Backend Functions من الإعدادات',
        url: url
      });
    }, 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="bg-white/10 backdrop-blur-xl border-white/20 overflow-hidden">
        <CardContent className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600">
              <Download className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">تنزيل الفيديوهات</h2>
              <p className="text-white/60 text-sm">من جميع المنصات الشهيرة</p>
            </div>
          </div>

          {/* Supported Platforms */}
          <div className="flex flex-wrap gap-2 mb-6">
            {platforms.map((platform) => (
              <span
                key={platform.name}
                className={`${platform.color} text-white text-xs px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5`}
              >
                <span className="text-sm">{platform.icon}</span>
                {platform.name}
              </span>
            ))}
          </div>

          {/* URL Input */}
          <div className="relative mb-4">
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40">
              <Link2 className="w-5 h-5" />
            </div>
            <Input
              type="url"
              placeholder="الصق رابط الفيديو هنا..."
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setError('');
              }}
              className="w-full bg-white/10 border-white/20 text-white placeholder:text-white/40 pr-12 py-6 text-lg rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              dir="ltr"
            />
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4"
              >
                <div className="flex items-center gap-2 text-red-400 bg-red-500/10 px-4 py-3 rounded-xl">
                  <AlertCircle className="w-5 h-5" />
                  <span>{error}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <Button
            onClick={handleDownload}
            disabled={isLoading}
            className="w-full py-6 text-lg font-semibold bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/25"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                جاري المعالجة...
              </>
            ) : (
              <>
                <Download className="w-5 h-5 ml-2" />
                تنزيل الفيديو
              </>
            )}
          </Button>

          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-6"
              >
                <div className="bg-gradient-to-r from-violet-500/20 to-purple-500/20 rounded-xl p-6 border border-white/10">
                  <div className="flex items-center gap-3 mb-3">
                    <Play className="w-8 h-8 text-violet-400" />
                    <div>
                      <p className="text-white font-semibold">تم التعرف على المنصة</p>
                      <p className="text-violet-300">{result.platform}</p>
                    </div>
                  </div>
                  <p className="text-white/70 text-sm bg-white/5 rounded-lg p-3">
                    {result.message}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
}