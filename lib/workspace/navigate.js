const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

// Changes the address without a trip to the server: every project screen is already in the browser and loads its own data.
export function showPath(path, { replace = false } = {}) {
  const href = `${BASE_PATH}${path}`;
  const { pathname, search } = window.location;
  if (href === `${pathname}${search}`) return;
  if (replace) window.history.replaceState(null, "", href);
  else window.history.pushState(null, "", href);
}

// Opens an app path: in place when only the query changes (the open tab lives there), through the router otherwise.
export function openPath(router, path) {
  if (window.location.pathname === `${BASE_PATH}${path.split("?")[0]}`) showPath(path);
  else router.push(path, { scroll: false });
}
