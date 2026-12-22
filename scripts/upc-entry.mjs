// Source for public/vendor/upc.js. Rebuild in a temporary directory containing this file:
// npm install --no-save @zxing/library@0.21.3 ts-custom-error@3.3.1 esbuild@0.25.12
// npx esbuild upc-entry.mjs --bundle --minify --format=esm --target=safari14 --banner:js='/*! ZXing JS 0.21.3, bundled and minified for CutIQ. See zxing-LICENSE.txt. */' --outfile=upc.js
// Copy upc.js into public/vendor and retain the adjacent license notices.
import Reader from '@zxing/library/es2015/core/oned/MultiFormatUPCEANReader';
import Source from '@zxing/library/es2015/core/RGBLuminanceSource';
import Bitmap from '@zxing/library/es2015/core/BinaryBitmap';
import Binarizer from '@zxing/library/es2015/core/common/HybridBinarizer';
const reader=new Reader();
export function decode({data,width,height}){
  const source=new Source(new Int32Array(data.buffer,data.byteOffset,width*height),width,height);
  try{return reader.decode(new Bitmap(new Binarizer(source))).getText();}
  catch{return null;}
}
