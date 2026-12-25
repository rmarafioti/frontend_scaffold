// Scaffold element: one image with a desktop and a mobile source. next/image's getImageProps
// builds both, and a <picture> lets the browser pick by screen width. mobileQuery is the media
// query that picks the mobile source (the scaffold's 800px unless a site passes its own). Each
// source may carry `sizes`, how wide it is shown, so the browser fetches a file that width rather
// than one sized to the photo's full width. The mobile <source> carries its own width and height,
// so a phone reserves the mobile photo's shape before it loads, not the desktop one's.
import { getImageProps } from "next/image";

import styles from "@/app/_styling/responsive_image.module.css";

const MOBILE_QUERY = "(max-width: 800px)";

export default function ResponsiveImage({
  photoData,
  className = "",
  mobileQuery = MOBILE_QUERY,
}) {
  const { desktop, mobile, alt } = photoData;
  const sharedProps = { alt, preload: true };

  const {
    props: {
      srcSet: mobileSrcSet,
      sizes: mobileSizes,
      width: mobileWidth,
      height: mobileHeight,
    },
  } = getImageProps({ ...sharedProps, ...mobile });
  const { props: desktopProps } = getImageProps({
    ...sharedProps,
    ...desktop,
  });

  return (
    <picture>
      <source
        media={mobileQuery}
        srcSet={mobileSrcSet}
        sizes={mobileSizes}
        width={mobileWidth}
        height={mobileHeight}
      />
      <img
        {...desktopProps}
        alt={alt}
        className={`${styles.image} ${className}`}
      />
    </picture>
  );
}
