import { arrangeMaps } from '@/content/arrange';
import type { Content } from '@/content/schema';
import { Opening } from '../frame/opening';
import { FirstStop } from '../map/first-stop';
import { Map } from '../map/map';
import styles from './home.module.css';

/** What this place is, and the way to every subject. */
export function Home({ content }: { content: Content }) {
  const { site } = content;
  const maps = arrangeMaps(content);
  return (
    <div className={`container ${styles.home}`}>
      <Opening title={site.title} text={site.summary} />
      {maps.length === 0 && <FirstStop text={site.empty} />}
      {maps.map((map) => (
        <section key={map.collection.id}>
          <h2 className={maps.length > 1 ? styles.collection : 'visually-hidden'}>
            {map.collection.name}
          </h2>
          <Map map={map} />
        </section>
      ))}
    </div>
  );
}
