# Resale Inventory PWA - Prototype

What you get:
- A lightweight Progressive Web App (PWA) that runs in your phone browser.
- Take photos, auto-generate SKU, edit details, and save items to the device (localStorage).
- Export inventory as CSV, search, mark sold, and delete items.
- The Auto-fill (AI) button is a placeholder. You can wire it to an AI image recognition API (OpenAI Vision, Google Cloud Vision) by creating a small server endpoint that accepts base64 image data, calls the AI API, and returns parsed fields (brand, size, category).

How to use (quick):
1. Unzip the package and open `index.html` in a modern mobile browser (Chrome, Safari).
2. On Android, open the folder in a file browser and "Open with" Chrome, or serve the folder with a tiny local server (e.g. `npx serve`). On iPhone, use Safari and host it or open the file directly.
3. To "install" on your phone: open the page in the browser and choose "Add to Home Screen" (Android Chrome) or "Add to Home Screen" in Safari (iOS).
4. The app stores data locally — it's free forever and private to your device. Back up by exporting CSV.

Integrating AI auto-fill (recommended approach):
- Build a tiny server endpoint (AWS Lambda, Vercel, Render) that receives `{ imageBase64 }` and calls an AI service.
- Example server response format (JSON): `{ "brand":"Zara", "category":"Dress", "size":"M", "color":"Red", "confidence":0.87 }`
- Update `app.js` autoFillBtn click handler to `fetch('/api/recognize', {method:'POST', body:JSON.stringify({imageBase64: data})})` and apply response fields.

Notes & next steps:
- This is a prototype focusing on being installable/free: runs entirely in-browser and doesn't require any accounts.
- If you want a multi-device sync or cloud backup, we can wire it to Firebase / Supabase and also integrate real AI recognition.
- If you'd like, I can help generate the serverless function code for OpenAI Vision or Google Cloud Vision and show how to host it (may require API keys from those providers).
