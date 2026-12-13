import { Show } from 'solid-js';
import { t as tl } from '../lib/i18n';
import { isTauri } from '../api/backend';

/** The public browser demo's notice (built with VITE_SYNKOPA_DEMO=1): this page is the interface on the
 * in-browser mock backend, so it says so plainly and points at the desktop app. Never in the desktop app. */
export const DEMO_BUILD = !!import.meta.env.VITE_SYNKOPA_DEMO;
export const DOWNLOAD_URL = 'https://github.com/miskibin/synkopa/releases/latest';

export function DemoBanner() {
  return (
    <Show when={DEMO_BUILD && !isTauri()}>
      <div class="demobar" role="note">
        <span class="demotag">{tl('d.demo.label')}</span>
        <span class="demotext" title={tl('d.demo.text')}>{tl('d.demo.text')}</span>
        <a class="smallbtn demodl" href={DOWNLOAD_URL} target="_blank" rel="noopener">{tl('d.demo.download')}</a>
      </div>
    </Show>
  );
}
