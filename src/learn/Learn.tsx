import React from 'react';
import { useStore, go } from '../ui/store';
import { Header, Btn } from '../ui/components';
import { Icon } from '../ui/icons';
import { LESSONS, GROUPS } from './lessons';
import { DIAGRAMS } from './diagrams';
import { LibCard } from '../ui/Pages';
import { LIBRARY } from '../core/library';

export function Learn({ lessonId }: { lessonId?: string }) {
  const { t, lang, n } = useStore();
  if (lessonId) {
    const i = LESSONS.findIndex((l) => l.id === lessonId);
    const L = LESSONS[i];
    if (!L) return <div className="page"><Header title={t('notFound')} back="learn" /></div>;
    const next = LESSONS[i + 1];
    return (
      <div className="page lesson">
        <Header title={L.title[lang]} back="learn" sub={GROUPS[L.group][lang]} />
        <p className="lead">{L.intro[lang]}</p>
        <ol className="lesson-steps">
          {L.steps.map((s, j) => {
            const D = s.diagram ? DIAGRAMS[s.diagram] : null;
            return (
              <li key={j}>
                {D && <div className="diagram-wrap"><D /></div>}
                <p>{s.text[lang]}</p>
              </li>
            );
          })}
        </ol>
        {L.practice && (
          <section>
            <h3 className="section-title">{t('tryIt')}</h3>
            <div className="hscroll">
              {L.practice.map((id) => {
                const it = LIBRARY.find((x) => x.id === id);
                return it ? <LibCard key={id} item={it} /> : null;
              })}
            </div>
          </section>
        )}
        {next && (
          <Btn kind="primary" block icon="fwd" className="flipx-icon" onClick={() => go(`learn/${next.id}`)}>
            {t('nextLesson')}: {next.title[lang]}
          </Btn>
        )}
      </div>
    );
  }
  const groups = Object.keys(GROUPS) as (keyof typeof GROUPS)[];
  return (
    <div className="page">
      <Header title={t('learn')} />
      <p className="muted">{t('learnIntro')}</p>
      {groups.map((g) => (
        <section key={g}>
          <h3 className="section-title">{GROUPS[g][lang]}</h3>
          <div className="lesson-list">
            {LESSONS.filter((l) => l.group === g).map((l) => (
              <button key={l.id} className="lesson-item" onClick={() => go(`learn/${l.id}`)}>
                <span className="lesson-num">{n(LESSONS.indexOf(l) + 1)}</span>
                <span className="grow">
                  <b>{l.title[lang]}</b>
                  <small className="muted">{l.intro[lang].slice(0, 80)}…</small>
                </span>
                <Icon name="fwd" className="flipx" />
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
