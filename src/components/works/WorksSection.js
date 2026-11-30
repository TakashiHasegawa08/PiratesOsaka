// トップページの Works セクション
import React from "react";
import { works } from "../../data/works";
import WorksGrid from "./WorksGrid";
import { SplitReveal, Magnetic, WipeLink } from "./motion";

export default function WorksSection() {
  return (
    <>
      <section id="works" className="worksSection">
        <div className="contents_inner">
          <div className="worksSection__head">
            <SplitReveal text="Works" className="worksHeading" />
            <p className="worksSection__lead">
              つくってきたアプリ、Webサイト、イベント、
              <br className="PC-only" />
              そして自分たちで動かしているプロジェクト。
            </p>
          </div>
          <WorksGrid limit={6} />
          <div className="worksSection__more">
            <Magnetic>
              <WipeLink to="/works" className="pillBtn">
                <span>すべての実績を見る（{works.length}件）</span>
              </WipeLink>
            </Magnetic>
          </div>
        </div>
      </section>
    </>
  );
}
