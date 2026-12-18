import { useEffect } from "react";
import { getRouteMeta, NOT_FOUND_ROUTE, SITE_ORIGIN } from "../config/routes";
import { useRouter } from "../context/RouterContext";

function upsertMeta(attributeName, attributeValue, content) {
  let element = document.head.querySelector(
    `meta[${attributeName}="${attributeValue}"]`,
  );

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attributeName, attributeValue);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');

  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }

  link.setAttribute("href", href);
}

function PageSEO() {
  const { currentPath } = useRouter();

  useEffect(() => {
    const matchedRoute = getRouteMeta(currentPath);
    const meta = matchedRoute || NOT_FOUND_ROUTE;
    const canonicalPath = matchedRoute ? matchedRoute.path : currentPath;
    const canonicalUrl = `${SITE_ORIGIN}${canonicalPath === "/" ? "/" : canonicalPath}`;

    document.title = meta.title;
    upsertMeta("name", "description", meta.description);
    upsertMeta("property", "og:title", meta.title);
    upsertMeta("property", "og:description", meta.description);
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("name", "twitter:title", meta.title);
    upsertMeta("name", "twitter:description", meta.description);
    upsertCanonical(canonicalUrl);
  }, [currentPath]);

  return null;
}

export default PageSEO;
