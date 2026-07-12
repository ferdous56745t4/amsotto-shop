import { Hind_Siliguri } from "next/font/google";
import "./globals.css";
import FacebookPixel from "@/components/FacebookPixel";
import GoogleTagManager, { GTMNoScript } from "@/components/GoogleTagManager";
import { Suspense } from "react";
import dbConnect from "@/lib/mongodb";
import Setting from "@/models/Setting";

const hindSiliguri = Hind_Siliguri({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ["bengali"],
  variable: "--font-hind-siliguri",
});

export const metadata = {
  title: "Premium ShopBD - আসল ও সুস্বাদু আমসত্ত্ব",
  description: "প্রিমিয়াম কোয়ালিটির সম্পূর্ণ প্রাকৃতিক ও স্বাস্থ্যসম্মত আমসত্ত্ব কিনুন Premium ShopBD থেকে।",
};

export default async function RootLayout({ children }) {
  let pixelId = '';
  let gtmId = '';
  try {
    await dbConnect();
    const settings = await Setting.find({ key: { $in: ['fb_pixel_id', 'gtm_id'] } });
    const fbPixelSetting = settings.find(s => s.key === 'fb_pixel_id');
    const gtmSetting = settings.find(s => s.key === 'gtm_id');
    
    if (fbPixelSetting) pixelId = fbPixelSetting.value;
    if (gtmSetting) gtmId = gtmSetting.value;
  } catch(e) {
    console.error("Error fetching tracking IDs:", e);
  }

  return (
    <html lang="bn" className={hindSiliguri.variable}>
      <body>
        <GTMNoScript gtmId={gtmId} />
        <Suspense fallback={null}>
          <FacebookPixel pixelId={pixelId} />
          <GoogleTagManager gtmId={gtmId} />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
