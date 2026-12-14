# NavBLE – APK

Navegación por zonas con tags BLE (Minew C10).

- `www/index.html` – la app
- `src/native.js` – puente nativo (Bluetooth, voz, pantalla encendida, GPS); se compila a `www/native.js`
- `.github/workflows/build-apk.yml` – compila la APK en GitHub Actions en cada push a `main`.
  La APK queda en la pestaña **Releases** del repositorio (archivo `NavBLE.apk`).
