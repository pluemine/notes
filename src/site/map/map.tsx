import type { SubjectMap } from '@/content/arrange';
import { Link } from '@/ui/link/link';
import { enter, revealGroup } from '@/ui/reveal/enter';
import { hrefOfSubject } from '../addresses';
import { colorOf } from '../color';
import styles from './map.module.css';
import { Rail } from './rail';

/** Every subject of a collection as a stop on the line of its field, group by group. */
export function Map({ map: { groups, fields, room } }: { map: SubjectMap }) {
  return (
    <div {...revealGroup}>
      <div
        className={styles.map}
        style={{ '--groups': groups.length, '--room': room, '--fields': fields.length }}
      >
        {fields.map(({ id, color }, row) => (
          <Rail key={id} className={styles.rail} style={{ ...colorOf(color), '--row': row }} />
        ))}
        {groups.map(({ id, name, stops }, group) => (
          <section key={id} className={styles.group} style={{ '--group': group }}>
            <h3>{name}</h3>
            <ul>
              {stops.map(({ subject, field, column, row }) => (
                <li key={subject.id}>
                  <Link
                    href={hrefOfSubject(subject.id)}
                    className={styles.stop}
                    {...enter('fade', 300 + column * 30, {
                      ...colorOf(field.color),
                      '--column': column,
                      '--row': row,
                    })}
                  >
                    <i className={styles.dot} />
                    {subject.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {fields.length > 1 && (
        <ul className={styles.fields}>
          {fields.map(({ id, name, color }) => (
            <li key={id} style={colorOf(color)}>
              <i />
              {name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
