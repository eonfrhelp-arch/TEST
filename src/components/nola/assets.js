// The one place any asset path lives. The `assets/` folder from the package is hosted
// on Base44 storage; every component builds its URLs through `asset()`.
const B = "https://base44.app/api/apps/6aa05de73547a8765d4f033a/files/mp/public/6aa05de73547a8765d4f033a/";
// Cleaned-edge re-cuts live on absolute URLs; `asset()` passes those through as-is.
const ABSOLUTE = {
  // Cropped to the can's own alpha bounds (the upload carries transparent padding), so it
// fills its box like the other two exports do.
  "can-tropical-punch.png": "https://media.base44.com/images/public/6aa05de73547a8765d4f033a/b46526678_tropic.png/v1/crop/x_48,y_144,w_658,h_1905,enc_auto/tropic.png",
  "can-berry-breeze.png": "https://media.base44.com/images/public/6aa05de73547a8765d4f033a/007d947fd_berry.png/v1/crop/x_47,y_144,w_659,h_1905,enc_auto/berry.png",
  "can-citrus-bloom.png": "https://media.base44.com/images/public/6aa05de73547a8765d4f033a/b0815850b_citrus.png/v1/crop/x_47,y_137,w_659,h_1912,enc_auto/citrus.png",
};
const FILES = {
  "ad-photo-m.jpg": "ced548606_ad-photo-m.jpg",
  "ad-photo.jpg": "b20d8e1d5_ad-photo.jpg",
  "can-berry-breeze.png": "c4992f9b3_can-berry-breeze.png",
  "can-citrus-bloom.png": "34edb4420_can-citrus-bloom.png",
  "can-tropical-punch.png": "a4a79f005_can-tropical-punch.png",
  "cta-wall-m.jpg": "52ccdce2d_cta-wall-m.jpg",
  "cta-wall.jpg": "3f029091b_cta-wall.jpg",
  "flash-2g.svg": "9de5cc670_flash-2g.svg",
  "flash-40.svg": "eb4ae398d_flash-40.svg",
  "flash-no.svg": "c0c997d78_flash-no.svg",
};
export const asset = (name) => ABSOLUTE[name] || B + FILES[name];