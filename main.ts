import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

serve(async (req) => {
  const url = new URL(req.url);
  const targetUrl = url.searchParams.get("file");

  if (!targetUrl) {
    return new Response("❌ Error: ?file=LINK ထည့်ပေးပါ", { status: 400 });
  }

  try {
    // ၁. မူရင်း Link ကို 'HEAD' နဲ့ လှမ်းစစ်မယ် (Video ကို မဒေါင်းဘူး၊ Size ပဲကြည့်တာ)
    // redirect: "follow" ကြောင့် အဆုံးထိ လိုက်သွားပြီး Final Link ကို ရှာမယ်
    const headResponse = await fetch(targetUrl, {
      method: "HEAD", 
      redirect: "follow",
    });

    // ၂. နောက်ဆုံးရောက်သွားတဲ့ Link အစစ် (Final Signed URL) ကို ယူမယ်
    const finalUrl = headResponse.url;
    
    // Size ကိုလည်း လိုရမယ်ရ ယူထားမယ် (Console မှာ ကြည့်ချင်ရင်)
    const fileSize = headResponse.headers.get("Content-Length");
    console.log(`File Size: ${fileSize}, Final URL: ${finalUrl}`);

    // ၃. App ကို Video Link အစစ်ဆီ လမ်းကြောင်းလွှဲပေးမယ် (Redirect)
    // Deno က ကြားကနေ Video ကို သယ်မပေးဘူး၊ လမ်းညွှန်ပဲ လုပ်ပေးတာ
    return new Response(null, {
      status: 302, // 302 Found (Redirect)
      headers: {
        "Location": finalUrl, // App ကို ဒီ Link ဆီ သွားခိုင်းမယ်
        "X-File-Size": fileSize || "Unknown" // App က ဖတ်တတ်ရင် ဖတ်အောင် ထည့်ပေးလိုက်မယ်
      },
    });

  } catch (err) {
    return new Response(`Error: ${err.message}`, { status: 500 });
  }
});
