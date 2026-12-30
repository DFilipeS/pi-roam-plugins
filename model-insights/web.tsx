import { defineFacet } from '@earendil-works/pi-roam/v1';
import { Components, componentOf, Popover, usePopup } from '@earendil-works/pi-roam/v1/web';
import { isValidElement, useLayoutEffect, useState } from 'react';
import styles from './insights.module.css';

import { ComposerFooterView, type ComposerFooterViewProps } from '@earendil-works/pi-roam/v1/web/transcript';
import { watchRate, type Rate, type Source } from './throughput.ts';

function Speed({ source }: { source: Source }) {
 const popup = usePopup();
 const [rate, setRate] = useState<Rate>();
 useLayoutEffect(() => watchRate(source, setRate), [source]);
 if (!rate) return null;
 return (
  <Popover.Root popup={popup}>
   <Popover.Trigger className={styles.rate} aria-label={`Token speed: ${rate.label}`}>
    {rate.label}
   </Popover.Trigger>
   <Popover.Portal>
    <Popover.Positioner align="end" side="top" sideOffset={4}>
     <Popover.Popup aria-label="Token speed" data-figure-detail="speed">
      <div className={styles.speedDetail}>
       <strong>{rate.model}</strong>
       <dl>{rate.rows.map(([name, value]) => (
        <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
       ))}</dl>
       <small>{rate.note}</small>
      </div>
     </Popover.Popup>
    </Popover.Positioner>
   </Popover.Portal>
  </Popover.Root>
 );
}

function Footer(props: ComposerFooterViewProps) {
 const { BuiltIn, figures } = props;
 // Reuse the figures' conversation store; fall back if its private shape changes.
 const source = isValidElement<{model?: Source}>(figures) ? figures.props.model : undefined;
 if (typeof source?.subscribe !== 'function' || typeof source.items !== 'function') return <BuiltIn {...props} />;
 return <BuiltIn {...props} figures={<div className={styles.metrics}>{figures}<Speed source={source} /></div>} />;
}

export default defineFacet((_host, self) => {
 self.contribute(Components, [componentOf(ComposerFooterView, Footer, { replaces: true })]);
});
