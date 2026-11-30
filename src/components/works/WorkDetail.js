// /works/:slug 実績の詳細
import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import Header from "../Header";
import Footer from "../Footer";
import { works, categoryLabel } from "../../data/works";
import { SplitReveal, RevealImage, Magnetic, WipeLink, useInViewOnce } from "./motion";

function FadeUp({ children, className = "", delay = 0 }) {
  const [ref, inView] = useInViewOnce({ threshold: 0.2 });
  return (
    <div ref={ref} className={`fadeUp ${inView ? "is-in" : ""} ${className}`} style={{ transitionDelay: `${delay}s` }}>
      {children}
    </div>
  );
}

export default function WorkDetail() {
  const { slug } = useParams();
  const index = works.findIndex((w) => w.slug === slug);
  const work = works[index];

  useEffect(() => {
    document.title = work ? `${work.title} | Works | 株式会社PO` : "Works | 株式会社PO";
  }, [work]);

  if (!work) {
    return (
      <div className="worksPage">
        <Header />
        <main className="contents_inner worksPage__inner">
          <p className="worksNotice">
            お探しの実績は見つかりませんでした。<WipeLink to="/works">実績一覧へ戻る</WipeLink>
          </p>
        </main>
        <Footer />
      </div>
    );
  }

  const next = works[(index + 1) % works.length];

  return (
    <div className="worksPage workDetail" key={work.slug}>
      <Header />
      <main className="contents_inner worksPage__inner">
        <header className="workDetail__head">
          <p className="workDetail__cat">
            <WipeLink to="/works">Works</WipeLink>
            <span>{categoryLabel(work.category)}</span>
          </p>
          <SplitReveal text={work.title} as="h1" className="worksHeading workDetail__title" immediate delay={0.35} />
          {work.subtitle && <p className="workDetail__sub">{work.subtitle}</p>}
        </header>

        <RevealImage src={work.image} alt={work.title} className="workDetail__hero" delay={0.5} />

        <div className="workDetail__body">
          <FadeUp className="workDetail__facts">
            <dl>
              {work.client && (
                <>
                  <dt>Client</dt>
                  <dd>{work.client}</dd>
                </>
              )}
              {work.year && (
                <>
                  <dt>Year</dt>
                  <dd>{work.year}</dd>
                </>
              )}
              {work.role && (
                <>
                  <dt>Role</dt>
                  <dd>{work.role.join(" / ")}</dd>
                </>
              )}
            </dl>
            {work.url && (
              <a className="workDetail__ext" href={work.url} target="_blank" rel="noopener noreferrer">
                {work.urlLabel || "サイトを見る"}
              </a>
            )}
          </FadeUp>

          <div className="workDetail__text">
            {work.body.map((p, i) => (
              <FadeUp key={i} delay={i * 0.08}>
                <p>{p}</p>
              </FadeUp>
            ))}
            {work.specs &&
              work.specs.map((s) => (
                <FadeUp key={s.label} className="workDetail__spec">
                  <h2>{s.label}</h2>
                  <ul>
                    {s.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </FadeUp>
              ))}
          </div>
        </div>

        <nav className="workNext" aria-label="次の実績">
          <p>Next</p>
          <WipeLink to={`/works/${next.slug}`} className="workNext__link">
            <span className="workNext__title">{next.title}</span>
            <span className="workNext__sub">{next.subtitle}</span>
          </WipeLink>
          <div className="worksSection__more">
            <Magnetic>
              <WipeLink to="/works" className="pillBtn">
                <span>実績一覧へ戻る</span>
              </WipeLink>
            </Magnetic>
          </div>
        </nav>
      </main>
      <Footer />
    </div>
  );
}
