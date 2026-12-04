/* Nola Soda — the wordmark.

   Vector supplied by Daniel (assets/nola-logo-new.svg, Illustrator export), replacing the
   image-traced version. Same letters — n, o with the four-point star cut out, l with its
   ascender, double-storey a — but drawn as clean curves, so the edges stay sharp at the
   footer's near-full-width size.

   The viewBox is the export's own, 350.58 x 150.71, ratio 2.326. The traced version was
   2.313, so anything sized by width (the footer) renders 0.6% shorter and nothing moves.
   The header sizes by height (24px) and the body of the word lands at the same size.

   The star in the o and the bowl of the a are holes cut by winding direction inside their
   own <path>; keep each letter's subpaths together. Fill is currentColor so the header can
   recolour it per section through --hdr-logo.
   Base44 / bundler: add `export default NolaLogo;` at the end of the file. */
function NolaLogo({ className = "", style = {} }) {
  return (
    <svg viewBox="0 0 350.58 150.71" fill="currentColor" role="img" aria-label="nola"
         className={className} style={style}>
      <path d="M0,40.76h23.91v15.38c5.48-11.48,17.8-18.11,30.23-18.11,22.12,0,36.12,14.74,36.12,41.07v68.88h-24.75v-63.72c0-17.06-7.69-25.28-19.8-25.28s-20.85,9.48-20.85,26.33v62.66H0V40.76Z"/>
      <path d="M161.4,38.44h0c-51.21-6.06-84.1,54.06-49.65,93.24,29.58,34.04,86.06,20.07,97.13-23.34,8.08-33.17-13.75-65.09-47.48-69.9ZM185.65,96.9c-4.94,1.68-10.3,4.28-14.64,7.09-8.63,6.31-13.12,17.33-16.25,27.23-2.05,3.49-4.16-8.77-4.8-9.15-.42-1.47-5.13-9.61-6.18-10.98-1.94-2.92-4.69-4.91-6.98-6.98-4.77-3.49-12.11-6.61-17.73-8.35-2.97-.31-3.13-2.34-.23-2.75,0,0,12.24-4.8,12.24-4.8,1.56-.86,6.23-3.56,7.44-4.8,6.91-5.59,10.75-13.94,13.61-22.54h0c1.29-5.62,2.86-4.88,3.78.23,0,0,2.4,6.29,2.4,6.29,1.28,3.01,4.54,9.51,6.75,11.9,6.14,7.5,17,11.28,25.85,14.42,1.67,2.02-4.6,2.56-5.26,3.2Z"/>
      <path d="M217.53,0h24.85v147.97h-24.85V0Z"/>
      <path d="M249.27,120.48c0-20.22,14.85-28.86,38.65-33.17,16.43-3.05,26.33-4.11,26.33-15.06,0-8.64-6.53-13.48-17.27-13.48-11.48,0-19.59,5.48-20.01,16.22h-24.22c.42-23.06,19.27-36.97,44.65-36.97,23.38,0,41.49,11.69,41.49,34.23v49.08c0,4.74,1.16,7.79,6.74,7.79,1.47,0,3.48-.21,4.95-.74v18.96c-1.9.84-6.32,2-11.37,2-12.22,0-19.06-6.53-21.48-16.22-7.16,10.74-19.69,17.59-34.96,17.59-19.27,0-33.49-10.64-33.49-30.23ZM314.25,115.64v-21.48c-5.16,4.95-10.22,6.85-21.91,9.58-11.9,2.84-18.22,6.32-18.22,14.95,0,8.11,5.48,11.48,13.8,11.48,11.58,0,21.48-5.9,26.33-14.53Z"/>
    </svg>
  );
}

export default NolaLogo;
