/**
 * AssetLoader — Loads /assets/original/assets_manifest.json and preloads images safely.
 * Gracefully handles missing or slow images so rendering always has a fallback.
 */
export class AssetLoader {
  constructor() {
    this.manifest = null;
    this.images = new Map();
    this.loaded = false;
  }

  async load(manifestUrl = '/assets/original/assets_manifest.json') {
    if (this.loaded) return this.images;
    try {
      const res = await fetch(manifestUrl);
      if (res.ok) {
        this.manifest = await res.json();
        const assets = Array.isArray(this.manifest?.assets) ? this.manifest.assets : [];
        await Promise.all(assets.map(a => this._loadImage(a.name, a.path)));
      }
    } catch {
      // Procedural canvas fallback remains available
    }
    this.loaded = true;
    return this.images;
  }

  _loadImage(name, path) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        this.images.set(name, img);
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = path;
    });
  }

  get(name) {
    return this.images.get(name) || null;
  }

  has(name) {
    return this.images.has(name);
  }
}
