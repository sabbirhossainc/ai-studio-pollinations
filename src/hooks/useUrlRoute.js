import { useEffect, useState } from "react";

// The page shown is kept in the URL's `page` query parameter, so a reload or a shared link
// opens the same page and Back/Forward switch pages. Create Image is the plain URL.
//   /                -> "create"      /?page=text     -> "text"
//   /?page=audio     -> "audio"       /?page=download -> "download"
// Any other `page` value opens Create Image and the URL is corrected in place.
const PAGE_PARAM = "page";
const ROUTES = ["create", "audio", "text", "download"];
const DEFAULT_ROUTE = "create";

const readPage = () => new URLSearchParams(window.location.search).get(PAGE_PARAM);

const routeFromUrl = () => {
  const page = readPage();
  return page !== DEFAULT_ROUTE && ROUTES.includes(page) ? page : DEFAULT_ROUTE;
};

// The current URL with `page` set for `route` (removed for Create Image); other params stay.
const urlFor = (route) => {
  const url = new URL(window.location.href);
  if (route === DEFAULT_ROUTE) url.searchParams.delete(PAGE_PARAM);
  else url.searchParams.set(PAGE_PARAM, route);
  return `${url.pathname}${url.search}${url.hash}`;
};

// Rewrites an unknown or redundant `page` value without adding a history entry.
const correctUrl = (route) => {
  const page = readPage();
  const canonical = route === DEFAULT_ROUTE ? null : route;
  if (page !== canonical) window.history.replaceState(null, "", urlFor(route));
};

const useUrlRoute = () => {
  // Read synchronously so the first render already shows the page from the URL.
  const [route, setRouteState] = useState(routeFromUrl);

  useEffect(() => {
    correctUrl(routeFromUrl());

    const handlePopState = () => {
      const next = routeFromUrl();
      correctUrl(next);
      setRouteState(next);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Switching pages adds a history entry; clicking the current page changes nothing.
  const setRoute = (next) => {
    const target = ROUTES.includes(next) ? next : DEFAULT_ROUTE;
    if (target === route) return;
    window.history.pushState(null, "", urlFor(target));
    setRouteState(target);
  };

  return [route, setRoute];
};

export default useUrlRoute;
