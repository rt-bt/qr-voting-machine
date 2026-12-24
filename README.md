# QR Voting Machine — Single Master QR + Mark & Vote + Print + Winner

Zero-setup, **100% offline** Web Voting Machine jo seedhe browser me chalti hai!

## Exact Flow
1. **Scan Master QR Code:** Booth screen par ek **Master QR Code** (`EVM-VOTE-QR`) rehta hai. Usse download/print karke lagayein, aur webcam, USB scanner, photo upload ya phone camera se scan karein.
2. **Enter Voter Name:** QR scan hote hi **Voter ka Naam** dalne ka box khulta hai (`OK` dabayein).
3. **Mark & Vote:** Candidate list khulti hai — pasandida candidate ko **✓ MARK** karke **Vote Karein →** dabayein.
4. **Print Vote Paper & Voice:**
   - Asli EVM beep + voice announcement: **"Dear `<voter name>`, aapka vote confirm ho gaya"**
   - Screen par animated **Vote Paper (VVPAT Parchi)** aur **🖨️ Print Vote Paper** button (`58mm` / `80mm` thermal printer ya A4).
5. **Admin Panel** (Default PIN: `1234`):
   - **🏆 Winner Banner:** Automatically batata hai **kaun winner hai** (ya tie hai) aur lead margin kitna hai
   - **📊 Kisko Kitna Vote Mila:** Sorted bar chart + exact counts & percentage + CSV Export
   - **👥 Kaun Kisko Vote Diya:** Complete searchable/filterable list (`Voter Name → Candidate Voted + Slip No + Time`) + CSV Export
   - **🎫 Master QR Code:** PNG download, A4 QR Poster print, ya custom mobile URL set karein (`?vote=1`)

## Kaise Chalayein?
- **Best (Webcam QR Scanning ON):** [start-voting-machine.bat](start-voting-machine.bat) par double-click karein (`http://localhost:8765`).
- **Quick Direct Open:** [index.html](index.html) ko seedhe Chrome/Edge me kholein.
- **Direct Silent Thermal Print:** Chrome shortcut me `--kiosk-printing` flag lagakar Admin Settings me **Auto-Print** ON karein:
  ```text
  "C:\Program Files\Google\Chrome\Application\chrome.exe" --kiosk-printing http://localhost:8765
  ```
