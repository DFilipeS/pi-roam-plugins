import { watchProviders } from './provider.ts';
import { defineFacet } from '@earendil-works/pi-roam/v1';
import { pageHold } from '@earendil-works/pi-roam/v1/web';
import { useLayoutEffect } from 'react';
import styles from './icons.module.css';

export default defineFacet((_host, self) => {
 pageHold(self, function ProviderIcons() {
  useLayoutEffect(() => {
   const root = document.documentElement;
   root.classList.add(styles.icons);
   const stop = watchProviders();
   return () => {
    stop();
    root.classList.remove(styles.icons);
   };
  }, []);
  return null;
 });
});
