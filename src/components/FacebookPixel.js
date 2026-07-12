'use client';

import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { useEffect } from 'react';

export const pageview = () => {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', 'PageView');
  }
};

export const trackEvent = (name, options = {}) => {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', name, options);
  }
};

export const trackAdvancedEvent = (name, params = {}, userData = null) => {
  if (typeof window !== 'undefined' && window.fbq) {
    const now = new Date();
    
    // Global parameters requested by user
    const globalParams = {
      event_day: now.toLocaleDateString('en-US', { weekday: 'long' }),
      event_hour: now.getHours().toString(),
      event_month: now.toLocaleDateString('en-US', { month: 'long' }),
      event_url: window.location.href,
      landing_page: window.location.pathname,
      page_title: document.title,
      post_id: '', 
      post_type: 'landing_page',
      traffic_source: document.referrer || 'direct',
      user_role: 'customer'
    };

    const finalParams = { ...globalParams, ...params };

    // Set advanced matching if user data is provided
    if (userData) {
      const advancedMatching = {};
      if (userData.phone) advancedMatching.ph = userData.phone.replace(/[^0-9]/g, ''); // FB expects digits
      if (userData.name) {
        const parts = userData.name.split(' ');
        advancedMatching.fn = parts[0]?.toLowerCase();
        if (parts.length > 1) advancedMatching.ln = parts.slice(1).join(' ').toLowerCase();
      }
      if (userData.email) advancedMatching.em = userData.email.toLowerCase();
      
      // We pass the advanced matching object in the track call 
      // (Some custom CAPI scripts use this format in the payload)
      finalParams.ud = advancedMatching;
    }

    const standardEvents = ['PageView', 'ViewContent', 'AddToCart', 'InitiateCheckout', 'Purchase'];
    const trackType = standardEvents.includes(name) ? 'track' : 'trackCustom';
    
    // 1. Push to Facebook Pixel directly
    window.fbq(trackType, name, finalParams);
    
    // 2. Push to Google Tag Manager (GTM) DataLayer
    window.dataLayer = window.dataLayer || [];
    const dataLayerObj = {
      event: name,
      'DLV-FB-Content ID': params.content_ids ? params.content_ids.join(',') : '',
      'DLV-FB- Content Name': params.content_name || params.product_name || '',
      'DLV-FB-Content Category': params.content_category || 'product',
      'DLV-FB-Currency': params.currency || 'BDT',
      'DLV-FB-Value': params.value || 0,
      
      // Send the standard ecommerce object for GA4 compatibility
      ecommerce: {
        currency: params.currency || 'BDT',
        value: params.value || 0,
        items: [{
          item_id: params.content_ids ? params.content_ids[0] : '',
          item_name: params.content_name || params.product_name || '',
          price: params.value || 0,
          quantity: params.contents ? params.contents[0]?.quantity : 1
        }]
      }
    };

    if (userData) {
      dataLayerObj['DLV-Phone'] = userData.phone || '';
      dataLayerObj['DLV-Email'] = userData.email || '';
      const parts = userData.name ? userData.name.split(' ') : [];
      dataLayerObj['DLV-First Name'] = parts[0] || '';
      dataLayerObj['DLV-Last Name'] = parts.slice(1).join(' ') || '';
      dataLayerObj['DLV-City'] = userData.city || '';
      dataLayerObj['DLV-State'] = userData.state || '';
      dataLayerObj['DLV-Postcode'] = userData.zip || '';
      dataLayerObj['DLV-Country'] = 'BD';
      dataLayerObj['DLV-External ID'] = userData.phone || '';
    }

    window.dataLayer.push(dataLayerObj);
  }
};

export default function FacebookPixel({ pixelId }) {
  const pathname = usePathname();

  useEffect(() => {
    // This pageview only triggers the first time (it's important for Pixel to have real information)
    pageview();
  }, [pathname]);

  if (!pixelId) return null;

  return (
    <Script
      id="fb-pixel"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${pixelId}');
        `,
      }}
    />
  );
}
