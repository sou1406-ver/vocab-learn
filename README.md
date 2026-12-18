# Vocab Learn

[Mở Vocab Learn](https://vocab-learn-rho.vercel.app) · [Ôn thử](https://vocab-learn-rho.vercel.app/review)

Vercel tự động build và triển khai mỗi lần push lên `main`. Firestore rules vẫn triển khai thủ công qua GitHub Actions.

Dùng Node 24 LTS, npm và Java 25 cho emulator. Chạy `npm ci` rồi `npm run dev`. Trang tra từ hoạt động khi chưa có Firebase.

Sao chép `.env.example` thành `.env.local`. Điền `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` từ cấu hình web Firebase. Bật Google trong Auth, thêm localhost và tên miền triển khai vào Authorized domains, tạo Firestore. Dữ liệu tiến độ được lưu ngoại tuyến trên thiết bị. Chỉ đặt `AI_API_KEY` ở môi trường server Vercel. API feedback hiện trả 501.

## Dữ liệu

- `npm run generate` sinh lại types từ schema và cấu trúc bao ngoài.
- `npm run validate-dictionary` kiểm tra schema và liên kết.
- `npm run split-dictionary` kiểm tra rồi tạo chỉ mục và 23 lô trong public/dictionary. Dev và build tự chạy cả sinh type và chia lô.
- `npm run build` tạo dist cho Vercel (preset Vite). Dùng `npx vite preview` để thử PWA. Chỉ mục được cache sẵn, từng lô được cache sau khi mở.
- Ô nhập, dữ liệu gốc từ và các quy ước ôn, tra cứu, đăng nhập kế thừa từ [vocab-web](https://github.com/sou1406-ver/vocab-web/tree/84de36cc421e5edc1ac0b7fd9ab348e18ec9c963). Xem thêm [nguồn từ điển](data/dictionary/ATTRIBUTION.md).

## Kiểm tra và triển khai

`npm run lint` → `npm run typecheck` → `npm test` → `npm run validate-dictionary` → `npm run test:rules`. Bước cuối tự bật và tắt Firestore Emulator (demo-vocab-learn, cổng 8080). Chạy riêng bằng `npx firebase emulators:start --only firestore --project demo-vocab-learn`. Web dùng dự án trong env.

Để triển khai rules, đặt GitHub secret `FIREBASE_SERVICE_ACCOUNT` (JSON tài khoản dịch vụ) và variable `FIREBASE_PROJECT_ID`. Chạy thủ công Actions → CI → Run workflow trên main sau khi kiểm tra dự án đích. Rules này chỉ dành cho dự án mới, sẽ chặn các collection riêng của ứng dụng cũ. Push và PR chỉ kiểm tra.
