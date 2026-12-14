// Puente nativo para NavBLE (Capacitor). Expone window.NAT
import { Capacitor } from '@capacitor/core';
import { BleClient, ScanMode } from '@capacitor-community/bluetooth-le';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { Haptics } from '@capacitor/haptics';
import { Share } from '@capacitor/share';
import { Geolocation } from '@capacitor/geolocation';
import { Clipboard } from '@capacitor/clipboard';

const hexOf = dv => { let s = ''; for (let i = 0; i < dv.byteLength; i++) s += dv.getUint8(i).toString(16).padStart(2, '0'); return s; };
let inited = false;

window.NAT = {
  isNative: Capacitor.isNativePlatform(),

  async startScan(cb) {
    if (!inited) { await BleClient.initialize({ androidNeverForLocation: false }); inited = true; }
    if (!(await BleClient.isEnabled())) {
      try { await BleClient.requestEnable(); } catch (e) { throw new Error('BT_OFF'); }
      if (!(await BleClient.isEnabled())) throw new Error('BT_OFF');
    }
    try { if (!(await BleClient.isLocationEnabled())) throw new Error('LOC_OFF'); } catch (e) { if (e.message === 'LOC_OFF') throw e; }
    await BleClient.requestLEScan({ allowDuplicates: true, scanMode: ScanMode.SCAN_MODE_LOW_LATENCY }, r => {
      const md = {}, sd = {};
      for (const [k, v] of Object.entries(r.manufacturerData || {})) md[k] = v;
      for (const [k, v] of Object.entries(r.serviceData || {})) sd[k] = v;
      cb({ mac: r.device && r.device.deviceId, name: r.localName || (r.device && r.device.name) || '', rssi: r.rssi, md, sd });
    });
  },
  async stopScan() { try { await BleClient.stopLEScan(); } catch (e) {} },
  openLocationSettings() { return BleClient.openLocationSettings(); },
  openBluetoothSettings() { return BleClient.openBluetoothSettings(); },
  openAppSettings() { return BleClient.openAppSettings(); },

  async speak(text, append) {
    if (!append) { try { await TextToSpeech.stop(); } catch (e) {} }
    if (!text) return;
    try { await TextToSpeech.speak({ text, lang: 'es-CL', rate: 1.0, pitch: 1.0, volume: 1.0, category: 'playback', queueStrategy: append ? 1 : 0 }); }
    catch (e) { try { await TextToSpeech.speak({ text, lang: 'es-ES', rate: 1.0 }); } catch (e2) {} }
  },
  async keepAwake(on) { try { on ? await KeepAwake.keepAwake() : await KeepAwake.allowSleep(); } catch (e) {} },
  async vibrate(ms) { try { await Haptics.vibrate({ duration: Array.isArray(ms) ? ms.reduce((a, b) => a + b, 0) : ms }); } catch (e) {} },
  async share(title, text) { await Share.share({ title, text, dialogTitle: title }); },
  async copy(text) { await Clipboard.write({ string: text }); },
  async geo() {
    try { await Geolocation.requestPermissions(); } catch (e) {}
    const p = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 });
    return p.coords;
  },
  hexOf,
};
