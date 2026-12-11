import React from "react";
import { Link, useLocation } from "react-router-dom";
import { THASE_URL } from "./ExternalRedirect";

const Navigation = ({ onClose, isMobile = false }) => {
  const location = useLocation();

  return (
    <nav className="navigation">
      <ul className={isMobile ? "navList" : "pc-nav"}>
        <li>
          <Link
            to="/"
            onClick={onClose}
            className={location.pathname === "/" ? "active" : ""}
          >
            TOP
          </Link>
        </li>
        <li>
          <Link
            to="/#works"
            onClick={onClose}
            className={location.pathname === "/" && location.hash === "#works" ? "active" : ""}
          >
            Works
          </Link>
        </li>
        {/* <li>
          <a
            href="https://piratesbooks.lovesick.jp/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className={location.pathname === "/book" ? "active" : ""}
          >
            Book
          </a>
        </li> */}
        <li>
          <Link
            to="/#companyProfilePage"
            onClick={onClose}
            className={location.pathname === "/" ? "active" : ""}
          >
            Company
          </Link>
        </li>
        <li>
          <Link
            to="/#form"
            onClick={onClose}
            className={
              location.pathname === "/" && location.hash === "#form"
                ? "active"
                : ""
            }
          >
            Contact
          </Link>
        </li>
        <li>
          <a href={`${THASE_URL}/`} onClick={onClose}>
            T.HASE
          </a>
        </li>
      </ul>
    </nav>
  );
};

export default Navigation;
