# Хамгийн хамгийн — санал асуулга

## Тохируулах (нэг удаа)
1. https://console.firebase.google.com → **Add project**.
2. **Firestore Database** → Create database (production mode).
3. **Authentication** → Sign-in method → **Google** → Enable.
4. **Project settings** → Your apps → Web (`</>`) → гарсан `firebaseConfig`-ийг `config.js` руу хуулна.
5. `firestore.rules` доторх `YOUR_EMAIL@gmail.com`-ыг өөрийн Gmail-ээр соль. Firestore → **Rules** руу бүгдийг хуулаад **Publish**.
6. GitHub → New repository → энэ хавтасны файлуудыг upload → **Settings → Pages** → Branch: `main` → Save.
7. Firebase → Authentication → Settings → **Authorized domains** → `ТАНЫ-НЭР.github.io` нэмнэ.

## Ашиглах
1. `https://ТАНЫ-НЭР.github.io/REPO/admin.html` нээж нэвтрээд сурагчдын нэрсийг мөр мөрөөр нь буулгаж **Анги үүсгэх**.
2. Гарсан холбоосыг сурагчдад явуулна.
3. admin.html дээр үр дүнг харна. Санал аваагүй цолыг өөрөө сонгоно.

Нэрсийг GitHub дээр бүү хадгал (repo нийтэд нээлттэй). Холбоосыг зөвхөн ангидаа өг.
