// /works 実績一覧
import React, { useEffect } from "react";
import Header from "../Header";
import Footer from "../Footer";
import WorksGrid from "./WorksGrid";
import { SplitReveal, Magnetic } from "./motion";

export default function WorksIndex() {
  useEffect(() => {
    document.title = "Works | 株式会社PO";
  }, []);

  return (
    <div className="worksPage">
      <Header />
      <main className="contents_inner worksPage__inner">
        <header className="worksPage__head">
          <SplitReveal text="Works" as="h1" className="worksHeading worksHeading--xl" immediate delay={0.2} />
          <p className="worksSection__lead">
            株式会社POがつくってきたもの。
            <br />
            カテゴリーで絞り込んで見ることができます。
          </p>
        </header>
        <WorksGrid />
        <div className="worksSection__more">
          <Magnetic>
            <a href="/#form" className="pillBtn pillBtn--accent">
              <span>制作のご相談はこちら</span>
            </a>
          </Magnetic>
        </div>
      </main>
      <Footer />
    </div>
  );
}
