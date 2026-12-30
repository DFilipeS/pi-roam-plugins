import { defineFacet } from '@earendil-works/pi-roam/v1';
import { pageHold } from '@earendil-works/pi-roam/v1/web';
import { useLayoutEffect } from 'react';
import styles from './iris.module.css';
export default defineFacet((_host, self) => {
 pageHold(self, function IrisTheme() {
  useLayoutEffect(() => {
   const root = document.documentElement;
   root.classList.add(styles.iris);
   return () => {
    root.classList.remove(styles.iris);
   };
  }, []);
  return null;
 });
});
