import Script from 'next/script'

/**
 * Privacy-friendly analytics (Umami) + Meta Pixel for Facebook ads.
 * Both load only when their IDs are set in the environment, after the page is interactive.
 */
export function Analytics() {
  const umamiId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID
  const umamiSrc = process.env.NEXT_PUBLIC_UMAMI_SRC || 'https://cloud.umami.is/script.js'
  const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID
  return (
    <>
      {umamiId && <Script src={umamiSrc} data-website-id={umamiId} strategy="afterInteractive" />}
      {pixel && /^\d+$/.test(pixel) && (
        <Script id="meta-pixel" strategy="afterInteractive">{`
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${pixel}');fbq('track','PageView');`}</Script>
      )}
    </>
  )
}
