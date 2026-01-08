'use client';

import { useEffect } from 'react';
import { useTheme } from '@/store/theme';

export const ThemeResolver = () => {
  const { setTheme, setInitialized, initialized } = useTheme();

  useEffect(() => {
    if (initialized) return;

    const getCookie = (name: string) => {
      const value = '; ' + document.cookie;
      const parts = value.split('; ' + name + '=');
      if (parts.length === 2) return parts.pop()?.split(';').shift();
      return null;
    };

    const selectedTheme = getCookie('selectedTheme') as 'light' | 'dark' | 'system' | null;

    if (selectedTheme === 'light' || selectedTheme === 'dark' || selectedTheme === 'system') {
      setTheme(selectedTheme);
    }

    setInitialized(true);

    // Listen for system theme changes if selectedTheme is 'system'
    if (selectedTheme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => {
        setTheme('system');
      };
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    }
  }, [initialized, setTheme, setInitialized]);

  return (
    <script>{`!function(){function e(e){let t="; "+document.cookie,l=t.split("; "+e+"=");return 2===l.length?l.pop().split(";").shift():null}let t=e("selectedTheme"),l=e("theme"),m=l||"light";"system"===t?m=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light":("dark"===t||"light"===t)&&(m=t),document.documentElement.classList.remove("light","dark"),document.documentElement.classList.add(m),document.documentElement.style.colorScheme=m;let c="dark"===m?"#141414":"#f7f7f4",r=document.querySelector('meta[name="theme-color"]');r||((r=document.createElement("meta")).setAttribute("name","theme-color"),document.head.appendChild(r)),r.setAttribute("content",c);let a=document.querySelector('meta[name="color-scheme"]');a||((a=document.createElement("meta")).setAttribute("name","color-scheme"),document.head.appendChild(a)),a.setAttribute("content",m)}();`}</script>
    // <script>
    //   {`
    //     (function() {
    //       function getCookie(name) {
    //         const value = '; ' + document.cookie;
    //         const parts = value.split('; ' + name + '=');
    //         if (parts.length === 2) return parts.pop().split(';').shift();
    //         return null;
    //       }

    //       function getSystemTheme() {
    //         return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    //       }

    //       const selectedTheme = getCookie('selectedTheme');
    //       const themeCookie = getCookie('theme');

    //       let theme = themeCookie || 'light';

    //       // If selectedTheme is 'system', resolve to actual system theme
    //       if (selectedTheme === 'system') {
    //         theme = getSystemTheme();
    //       } else if (selectedTheme === 'dark' || selectedTheme === 'light') {
    //         theme = selectedTheme;
    //       }

    //       // Apply theme to root element
    //       document.documentElement.classList.remove('light', 'dark');
    //       document.documentElement.classList.add(theme);
    //       document.documentElement.style.colorScheme = theme;

    //       // Set theme-color meta tag
    //       const color = theme === 'dark' ? '#141414' : '#f7f7f4';
    //       let themeColorMeta = document.querySelector('meta[name="theme-color"]');
    //       if (!themeColorMeta) {
    //         themeColorMeta = document.createElement('meta');
    //         themeColorMeta.setAttribute('name', 'theme-color');
    //         document.head.appendChild(themeColorMeta);
    //       }
    //       themeColorMeta.setAttribute('content', color);

    //       // Set color-scheme meta tag
    //       let colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
    //       if (!colorSchemeMeta) {
    //         colorSchemeMeta = document.createElement('meta');
    //         colorSchemeMeta.setAttribute('name', 'color-scheme');
    //         document.head.appendChild(colorSchemeMeta);
    //       }
    //       colorSchemeMeta.setAttribute('content', theme);
    //     })();
    //   `}
    // </script>
  );
};
